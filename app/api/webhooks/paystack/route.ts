import { NextResponse } from "next/server";
import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";
import {
  BillingInterval,
  PLAN_PRICING,
  PlanId,
} from "@/lib/plans";

export const dynamic = "force-dynamic";

const VALID_PLAN_IDS: PlanId[] = [
  "free",
  "productivity",
  "professional",
  "business",
  "all_access",
  "team",
  "business_plus",
];

function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(req: Request) {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!secret || !supabaseUrl || !serviceRoleKey) {
    console.error("Paystack webhook environment configuration is incomplete.");
    return jsonError("Webhook configuration error.", 500);
  }

  const signature = req.headers.get("x-paystack-signature");

  if (!signature) {
    return jsonError("Missing payment signature.", 401);
  }

  let body: string;

  try {
    body = await req.text();

    const expectedSignature = crypto
      .createHmac("sha512", secret)
      .update(body)
      .digest("hex");

    const received = Buffer.from(signature, "utf8");
    const expected = Buffer.from(expectedSignature, "utf8");

    if (
      received.length !== expected.length ||
      !crypto.timingSafeEqual(received, expected)
    ) {
      return jsonError("Invalid payment signature.", 401);
    }
  } catch {
    return jsonError("Unable to verify payment signature.", 400);
  }

  const supabaseAdmin = createClient(
    supabaseUrl,
    serviceRoleKey,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );

  try {
    const event = JSON.parse(body);

    // Ignore unrelated Paystack events.
    if (event?.event !== "charge.success") {
      return NextResponse.json({ received: true });
    }

    const payment = event.data;
    const metadata = payment?.metadata;

    if (
      !payment ||
      payment.status !== "success" ||
      !payment.id ||
      !payment.reference ||
      !metadata
    ) {
      return jsonError("Incomplete payment information.", 400);
    }

    const userId = String(metadata.user_id || "");
    const requestedPlan = String(metadata.plan_id || "");
    const interval = String(metadata.billing_interval || "");

    if (
      !userId ||
      !VALID_PLAN_IDS.includes(requestedPlan as PlanId) ||
      (interval !== "monthly" && interval !== "yearly")
    ) {
      return jsonError("Invalid plan or account information.", 400);
    }

    const planId = requestedPlan as PlanId;
    const billingInterval = interval as BillingInterval;
    const pricing = PLAN_PRICING[planId];

    if (
      !pricing.availableForPurchase ||
      planId === "free"
    ) {
      return jsonError("This plan cannot be activated through checkout.", 400);
    }

    const canonicalPrice = pricing[billingInterval];
    const exchangeRate = Number(metadata.exchange_rate_used);
    const metadataExpectedAmount = Number(metadata.expected_amount_kobo);
    const actualAmount = Number(payment.amount);

    if (
      typeof canonicalPrice !== "number" ||
      !Number.isFinite(exchangeRate) ||
      exchangeRate <= 0 ||
      exchangeRate > 100000
    ) {
      return jsonError("Invalid payment pricing information.", 400);
    }

    const calculatedAmount = Math.round(
      canonicalPrice * exchangeRate * 100
    );

    if (
      payment.currency !== "NGN" ||
      !Number.isSafeInteger(actualAmount) ||
      actualAmount !== calculatedAmount ||
      metadataExpectedAmount !== calculatedAmount
    ) {
      return jsonError("Payment amount does not match the selected plan.", 400);
    }

    // Confirm that the account referenced by the payment exists.
    const {
      data: account,
      error: accountError,
    } = await supabaseAdmin.auth.admin.getUserById(userId);

    if (
      accountError ||
      !account?.user ||
      !account.user.email ||
      String(account.user.email).toLowerCase() !==
        String(payment.customer?.email || "").toLowerCase()
    ) {
      return jsonError("Payment account could not be verified.", 400);
    }

    // Idempotency check: an already processed payment must not be applied again.
    const { data: existingEvent, error: lookupError } =
      await supabaseAdmin
        .from("webhook_events")
        .select("id")
        .eq("provider_event_id", String(payment.id))
        .maybeSingle();

    if (lookupError) {
      console.error("Webhook event lookup failed:", lookupError);
      return jsonError("Unable to verify payment processing status.", 500);
    }

    if (existingEvent) {
      return NextResponse.json({
        received: true,
        message: "Payment already processed.",
      });
    }

    // Use the payment timestamp so repeated webhook deliveries produce
    // the same expiry date rather than extending the subscription again.
    const paidAtValue = payment.paid_at || payment.created_at;
    const paidAt = paidAtValue ? new Date(paidAtValue) : new Date();

    if (Number.isNaN(paidAt.getTime())) {
      return jsonError("Invalid payment date.", 400);
    }

    const periodEnd = new Date(paidAt);

    if (billingInterval === "yearly") {
      periodEnd.setUTCFullYear(periodEnd.getUTCFullYear() + 1);
    } else {
      periodEnd.setUTCMonth(periodEnd.getUTCMonth() + 1);
    }

    const { error: subscriptionError } = await supabaseAdmin
      .from("user_subscriptions")
      .upsert(
        {
          user_id: userId,
          plan_id: planId,
                    status: "active",
          billing_interval:
            billingInterval === "yearly" ? "annual" : "monthly",
          provider: "paystack",
          provider_customer_id: payment.customer?.customer_code || null,
          provider_subscription_id: null,
          current_period_end: periodEnd.toISOString(),
        },
        { onConflict: "user_id" }
      );

    if (subscriptionError) {
      console.error("Subscription activation failed:", subscriptionError);
      return jsonError("Unable to activate the paid plan.", 500);
    }

    // Record only after the subscription update succeeds.
    const { error: eventInsertError } = await supabaseAdmin
      .from("webhook_events")
      .insert({
        provider_event_id: String(payment.id),
        event_type: event.event,
      });

    if (eventInsertError && eventInsertError.code !== "23505") {
      console.error("Webhook event recording failed:", eventInsertError);
      return jsonError("Payment activation requires a retry.", 500);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Paystack webhook processing failed:", error);
    return jsonError("Webhook processing failed.", 500);
  }
}
