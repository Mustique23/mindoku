import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
const regularPriceId = process.env.STRIPE_PRO_PRICE_ID;
const foundersPriceId = process.env.STRIPE_PRO_FOUNDERS_PRICE_ID;

type CheckoutOffer = "regular" | "founder";

export async function POST(request: NextRequest) {
  const cookiesToSet: Array<{
    name: string;
    value: string;
    options?: Parameters<NextResponse["cookies"]["set"]>[2];
  }> = [];
  const body = (await request.json().catch(() => ({}))) as { offer?: CheckoutOffer };
  const offer: CheckoutOffer = body.offer === "founder" ? "founder" : "regular";

  if (!supabaseUrl || !supabaseAnonKey) {
    return jsonWithCookies(
      { error: "Sign in is not configured yet." },
      { status: 503 },
      cookiesToSet,
    );
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(nextCookies) {
        cookiesToSet.push(...nextCookies);
      },
    },
  });

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return jsonWithCookies(
      { error: "Sign in with Google or GitHub before upgrading to Pro." },
      { status: 401 },
      cookiesToSet,
    );
  }

  const priceId = offer === "founder" ? foundersPriceId : regularPriceId;

  if (!stripeSecretKey || !regularPriceId || !priceId) {
    return jsonWithCookies(
      { error: "Stripe checkout is not configured yet." },
      { status: 503 },
      cookiesToSet,
    );
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? request.nextUrl.origin;
  const stripe = new Stripe(stripeSecretKey);

  try {
    const checkoutSession = await stripe.checkout.sessions.create({
      allow_promotion_codes: true,
      cancel_url: `${appUrl}/pro/cancel`,
      client_reference_id: user.id,
      customer_email: user.email ?? undefined,
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      metadata: {
        offer,
        user_id: user.id,
      },
      mode: "subscription",
      subscription_data: {
        metadata: {
          offer,
          user_id: user.id,
        },
      },
      success_url: `${appUrl}/pro/success?session_id={CHECKOUT_SESSION_ID}`,
    });

    return jsonWithCookies({ url: checkoutSession.url }, { status: 200 }, cookiesToSet);
  } catch (error) {
    console.warn("Stripe checkout session creation failed", error);

    return jsonWithCookies(
      { error: "Stripe checkout is not configured yet." },
      { status: 503 },
      cookiesToSet,
    );
  }
}

function jsonWithCookies(
  body: { error?: string; url?: string | null },
  init: ResponseInit,
  cookiesToSet: Array<{
    name: string;
    value: string;
    options?: Parameters<NextResponse["cookies"]["set"]>[2];
  }>,
) {
  const response = NextResponse.json(body, init);

  cookiesToSet.forEach(({ name, options, value }) => {
    response.cookies.set(name, value, options);
  });

  return response;
}
