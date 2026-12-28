
import { createClient } from "@supabase/supabase-js";
import { PLAN_PRICING, PlanId } from "@/lib/plans";

type ActivationResult =
  | { success: true; alreadyProcessed: boolean }
  | { success: false; error: string; status?: string };

const VALID_PLAN_IDS: PlanId[] = [
  "productivity",
  "professional",
  "business",
];

function readMetadata(value: unknown): Record<string, unknown> | null {
  if (value && typeof value === "object") {
    return value as Record<string, unknown>;
  }

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch {
      return null;
    }
  }

  return null;
}

export async function verifyAndActivatePaystackTransaction(
  reference: string,
  expectedUserId?: string
): Promise<ActivationResult> {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY;

  if (!secret || !supabaseUrl || !serviceKey) {
    return {
      success: false,
      error: "Payment verification is not configured.",
    };
  }

  const normalizedReference = reference.trim();

  if (
    normalizedReference.length < 5 ||
    normalizedReference.length > 100 ||
    !/^[A-Za-z0-9.=~-]+$/.test(normalizedReference)
  ) {
    return { success: false, error: "Invalid payment reference." };
  }

  const verificationResponse = await fetch(
    `https://api.paystack.co/transaction/verify/${encodeURIComponent(normalizedReference)}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${secret}`,
        Accept: "application/json",
      },
      cache: "no-store",
    }
  );

  const verification = await verificationResponse.json();

  if (!verificationResponse.ok || verification?.status !== true) {
    return {
      success: false,
      error: "Paystack could not verify this payment reference.",
    };
  }

  const payment = verification.data;

  if (!payment || payment.reference !== normalizedReference) {
    return {
      success: false,
      error: "Payment reference could not be matched.",
    };
  }

  if (payment.status !== "success") {
    return {
      success: false,
      status: String(payment.status || "unknown"),
      error: "Payment has not been confirmed yet.",
    };
  }

  const metadata = readMetadata(payment.metadata);
  const userId = String(metadata?.user_id || "");
  const requestedPlan = String(metadata?.plan_id || "");
  const interval = String(metadata?.billing_interval || "");

  if (
    !metadata ||
    !userId ||
    !VALID_PLAN_IDS.includes(requestedPlan as PlanId) ||
    (interval !== "monthly" && interval !== "yearly")
  ) {
    return {
      success: false,
      error: "The verified payment does not contain valid plan information.",
    };
  }

  if (expectedUserId && userId !== expectedUserId) {
    return {
      success: false,
      error: "This payment belongs to a different account.",
    };
  }

  const planId = requestedPlan as PlanId;
  const billingInterval = interval as "monthly" | "yearly";
  const pricing = PLAN_PRICING[planId];
  const canonicalPrice = pricing[billingInterval];
  const exchangeRate = Number(metadata.exchange_rate_used);
  const expectedAmount = Number(metadata.expected_amount_kobo);
  const actualAmount = Number(payment.amount);

  if (
    !pricing.availableForPurchase ||
    typeof canonicalPrice !== "number" ||
    !Number.isFinite(exchangeRate) ||
    exchangeRate <= 0 ||
    exchangeRate > 100000
  ) {
    return {
      success: false,
      error: "Invalid payment pricing information.",
    };
  }

  const calculatedAmount = Math.round(
    canonicalPrice * exchangeRate * 100
  );

  if (
    payment.currency !== "NGN" ||
    !Number.isSafeInteger(actualAmount) ||
    actualAmount !== calculatedAmount ||
    expectedAmount !== calculatedAmount
  ) {
    return {
      success: false,
      error: "The verified payment amount does not match the selected plan.",
    };
  }

  const supabaseAdmin = createClient(supabaseUrl, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  const { data: accountResult, error: accountError } =
    await supabaseAdmin.auth.admin.getUserById(userId);

  const verifiedEmail = String(
    payment.customer?.email || ""
  ).toLowerCase();

  const accountEmail = String(
    accountResult?.user?.email || ""
  ).toLowerCase();

  if (
    accountError ||
    !accountResult?.user ||
    !accountEmail ||
    !verifiedEmail ||
    accountEmail !== verifiedEmail
  ) {
    return {
      success: false,
      error: "The payment account could not be verified.",
    };
  }

  const paidAtValue =
    payment.paid_at ||
    payment.paidAt ||
    payment.created_at ||
    payment.createdAt;

  const paidAt = paidAtValue
    ? new Date(paidAtValue)
    : new Date();

  if (Number.isNaN(paidAt.getTime())) {
    return {
      success: false,
      error: "The payment date is invalid.",
    };
  }

  const periodEnd = new Date(paidAt);
const originalDay = periodEnd.getUTCDate();
const monthsToAdd = billingInterval === "yearly" ? 12 : 1;

periodEnd.setUTCDate(1);
periodEnd.setUTCMonth(periodEnd.getUTCMonth() + monthsToAdd);

const lastDayOfTargetMonth = new Date(
  Date.UTC(
    periodEnd.getUTCFullYear(),
    periodEnd.getUTCMonth() + 1,
    0
  )
).getUTCDate();

periodEnd.setUTCDate(
  Math.min(originalDay, lastDayOfTargetMonth)
);
  
  const { data: activationResult, error: activationError } =
    await supabaseAdmin.rpc("activate_paystack_subscription", {
      p_provider_event_id: normalizedReference,
      p_event_type: "charge.success",
      p_user_id: userId,
      p_plan_id: planId,
      p_billing_interval:
        billingInterval === "yearly" ? "annual" : "monthly",
      p_provider_customer_id:
        payment.customer?.customer_code || null,
      p_current_period_end: periodEnd.toISOString(),
    });

  if (activationError) {
    console.error(
      "Paystack subscription activation failed:",
      activationError
    );

    return {
      success: false,
      error: "Payment was verified, but plan activation needs a retry.",
    };
  }

  return {
    success: true,
    alreadyProcessed: activationResult === "already_processed",
  };
}
