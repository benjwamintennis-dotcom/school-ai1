import { NextResponse } from "next/server"
import { syncBillingFromStripeSubscription } from "@/lib/billing/clerk-billing"
import { stripeWebhookConfigured, verifyStripeWebhook } from "@/lib/billing/stripe"

export async function POST(request: Request) {
  if (!stripeWebhookConfigured) {
    return NextResponse.json(
      { error: "Stripe webhooks are not configured yet." },
      { status: 503 }
    )
  }

  const payload = await request.text()
  const signatureHeader = request.headers.get("stripe-signature")

  try {
    const event = verifyStripeWebhook(payload, signatureHeader)

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as {
          mode?: string
          subscription?: string
          customer?: string
          client_reference_id?: string | null
          metadata?: Record<string, string>
        }

        if (session.mode === "subscription" && session.subscription) {
          await syncBillingFromStripeSubscription(session.subscription, {
            clerkUserId: session.client_reference_id || session.metadata?.clerkUserId || null,
            customerId: session.customer || null,
          })
        }
        break
      }

      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const subscription = event.data.object as { id?: string; customer?: string; metadata?: Record<string, string> }
        if (subscription.id) {
          await syncBillingFromStripeSubscription(subscription.id, {
            clerkUserId: subscription.metadata?.clerkUserId || null,
            customerId: subscription.customer || null,
          })
        }
        break
      }

      default:
        break
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error("[Billing] Stripe webhook error:", error)
    return NextResponse.json(
      { error: (error as Error).message || "Stripe webhook handling failed." },
      { status: 400 }
    )
  }
}
