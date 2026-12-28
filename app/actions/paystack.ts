"use server";

import { createClient } from "@/lib/supabase/server";
import {
  BillingInterval,
  PLAN_PRICING,
  PlanId,
} from "@/lib/plans";
import { verifyAndActivatePaystackTransaction } from "@/lib/paystack-server";

const VALID_PLAN_IDS: PlanId[] = [
  "free",
  "productivity",
  "professional",
  "business",
  "all_access",
  "team",
  "business_plus",
];

export async function initializePaystackCheckout(
  requestedPlan: string,
  interval: BillingInterval
) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Please sign in before choosing a plan." };
    }

    if (!VALID_PLAN_IDS.includes(requestedPlan as PlanId)) {
      return { error: "Invalid plan selected." };
    }

    if (interval !== "monthly" && interval !== "yearly") {
      return { error: "Invalid billing interval." };
    }

    const planId = requestedPlan as PlanId;
    const pricing = PLAN_PRICING[planId];

    if (!pricing.availableForPurchase) {
      return {
        error: "This plan is not available for purchase yet.",
      };
    }

    if (planId === "free") {
      return { error: "The Free plan does not require payment." };
    }

    // The server—not the browser—determines the amount.
    const priceUSD = pricing[interval];

    if (typeof priceUSD !== "number" || priceUSD <= 0) {
      return { error: "The selected plan does not have a valid price." };
    }

    const { data: currentSubscription, error: subscriptionError } =
      await supabase
        .from("user_subscriptions")
        .select("plan_id, status, current_period_end")
        .eq("user_id", user.id)
        .maybeSingle();

    if (subscriptionError) {
      return { error: "Unable to verify your current subscription." };
    }

    const currentPeriodIsValid =
  currentSubscription?.current_period_end &&
  new Date(currentSubscription.current_period_end).getTime() >
    Date.now();

if (
  currentSubscription?.status === "active" &&
  currentSubscription.plan_id === planId &&
  currentPeriodIsValid
) {
  return { error: "This is already your active plan." };
}

    if (!process.env.PAYSTACK_SECRET_KEY) {
      return { error: "Payment service is not configured." };
    }

    let exchangeRate = 0;

    try {
      const rateResponse = await fetch(
        "https://open.er-api.com/v6/latest/USD",
        { next: { revalidate: 3600 } }
      );

      if (!rateResponse.ok) {
        throw new Error("Exchange-rate service unavailable.");
      }

      const rateData = await rateResponse.json();
      exchangeRate = Number(rateData?.rates?.NGN);
    } catch {
      return {
        error:
          "We could not retrieve the current exchange rate. Please try again shortly.",
      };
    }

    if (
      !Number.isFinite(exchangeRate) ||
      exchangeRate <= 0 ||
      exchangeRate > 100000
    ) {
      return { error: "A valid exchange rate could not be confirmed." };
    }

    const amountInKobo = Math.round(
      priceUSD * exchangeRate * 100
    );

    if (!Number.isSafeInteger(amountInKobo) || amountInKobo <= 0) {
      return { error: "The payment amount could not be calculated." };
    }

    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL ||
      "https://klyvortech.vercel.app";

    const response = await fetch(
      "https://api.paystack.co/transaction/initialize",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: user.email,
          amount: amountInKobo,
          currency: "NGN",
          callback_url: `${siteUrl}/dashboard/settings/billing`,
          metadata: {
            user_id: user.id,
            plan_id: planId,
            billing_interval: interval,
            usd_price: priceUSD,
            exchange_rate_used: exchangeRate,
            expected_amount_kobo: amountInKobo,
          },
        }),
      }
    );

    const result = await response.json();

    if (!response.ok || !result.status || !result.data?.authorization_url) {
      return {
        error:
          result.message || "Paystack could not initialize this payment.",
      };
    }

    return {
      success: true,
      url: result.data.authorization_url,
    };
  } catch (error) {
    console.error("Paystack checkout initialization failed:", error);

    return {
      error: "An unexpected payment error occurred. Please try again.",
    };
  }
        }
export async function verifyPaystackCheckout(reference: string) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        success: false as const,
        error: "Please sign in to confirm your payment.",
      };
    }

    const result =
      await verifyAndActivatePaystackTransaction(
        reference,
        user.id
      );

    return result;
  } catch (error) {
    console.error("Payment callback verification failed:", error);

    return {
      success: false as const,
      error: "Unable to confirm your payment right now.",
    };
  }
}
