import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

export async function POST(request: NextRequest) {
  const cookiesToSet: Array<{
    name: string;
    value: string;
    options?: Parameters<NextResponse["cookies"]["set"]>[2];
  }> = [];
  const body = (await request.json().catch(() => ({}))) as { sessionId?: string };
  const sessionId = body.sessionId?.trim();

  if (!sessionId) {
    return jsonWithCookies(
      { error: "Stripe success is missing a checkout session." },
      { status: 400 },
      cookiesToSet,
    );
  }

  if (!supabaseUrl || !supabaseAnonKey) {
    return jsonWithCookies(
      { error: "Sign in is not configured yet." },
      { status: 503 },
      cookiesToSet,
    );
  }

  if (!stripeSecretKey) {
    return jsonWithCookies(
      { error: "Stripe checkout is not configured yet." },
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
      { error: "Sign in again to activate Mindoku Pro." },
      { status: 401 },
      cookiesToSet,
    );
  }

  const stripe = new Stripe(stripeSecretKey);

  try {
    const checkoutSession = await stripe.checkout.sessions.retrieve(sessionId);
    const sessionUserId = checkoutSession.metadata?.user_id;
    const isComplete = checkoutSession.status === "complete";
    const isPaid = checkoutSession.payment_status === "paid";

    if (sessionUserId !== user.id || !isComplete || !isPaid) {
      return jsonWithCookies(
        { error: "Stripe checkout could not be verified yet." },
        { status: 409 },
        cookiesToSet,
      );
    }

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ is_pro: true })
      .eq("id", user.id);

    if (updateError) {
      return jsonWithCookies({ error: updateError.message }, { status: 500 }, cookiesToSet);
    }

    return jsonWithCookies({ ok: true }, { status: 200 }, cookiesToSet);
  } catch (error) {
    console.warn("Stripe checkout confirmation failed", error);

    return jsonWithCookies(
      { error: "Stripe checkout could not be verified yet." },
      { status: 409 },
      cookiesToSet,
    );
  }
}

function jsonWithCookies(
  body: { error?: string; ok?: boolean },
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
