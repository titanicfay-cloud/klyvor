
import { NextResponse } from "next/server";
import crypto from "crypto";
import { verifyAndActivatePaystackTransaction } from "@/lib/paystack-server";

export const dynamic = "force-dynamic";

function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(req: Request) {
  const secret = process.env.PAYSTACK_SECRET_KEY;

  if (!secret) {
    console.error("Paystack webhook secret is not configured.");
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

  try {
    const event = JSON.parse(body);

    if (event?.event !== "charge.success") {
      return NextResponse.json({ received: true });
    }

    const reference = String(event?.data?.reference || "");

    if (!reference) {
      return jsonError("Payment reference is missing.", 400);
    }

    const result =
      await verifyAndActivatePaystackTransaction(reference);

    if (!result.success) {
      const retryableStatuses = [
        "pending",
        "ongoing",
        "processing",
        "queued",
      ];

      if (
        result.status &&
        retryableStatuses.includes(result.status)
      ) {
        return NextResponse.json(
          { error: result.error },
          {
            status: 503,
            headers: { "Retry-After": "30" },
          }
        );
      }

      return jsonError(result.error, 400);
    }

    return NextResponse.json({
      received: true,
      message: result.alreadyProcessed
        ? "Payment already processed."
        : "Payment verified and subscription activated.",
    });
  } catch (error) {
    console.error("Paystack webhook processing failed:", error);
    return jsonError("Webhook processing failed.", 500);
  }
}
