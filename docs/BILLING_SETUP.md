# Mindoku Billing Setup

Mindoku Pro uses Stripe Checkout for the MVP upgrade flow. The app does not use a Stripe service
role in the browser and does not expose Stripe secrets client-side.

## Environment Variables

Add these variables locally and in Vercel:

```bash
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_APP_URL=http://localhost:3000
STRIPE_PRO_PRICE_ID=price_...
STRIPE_PRO_FOUNDERS_PRICE_ID=price_...
```

`STRIPE_PRO_FOUNDERS_PRICE_ID` is optional for the app, but the $2 founder CTA will show
`Stripe checkout is not configured yet.` unless it is present.

Supabase auth must also be configured because Checkout requires a signed-in user:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

## Create the $5 Monthly Price

1. Open Stripe Dashboard in test mode.
2. Create a product named `Mindoku Pro`.
3. Add a recurring monthly price for `$5.00`.
4. Copy the generated price id into `STRIPE_PRO_PRICE_ID`.

## Create the $2 Founder Price

1. In the same `Mindoku Pro` product, add another recurring monthly price for `$2.00`.
2. Name it clearly, such as `Mindoku Pro Founder`.
3. Copy the generated price id into `STRIPE_PRO_FOUNDERS_PRICE_ID`.

## Add Env Vars to Vercel

1. Open the Vercel project.
2. Go to Settings, then Environment Variables.
3. Add the Stripe and Supabase variables for Preview and Production.
4. Set `NEXT_PUBLIC_APP_URL` to the deployed app URL in Production.
5. Redeploy after changing environment variables.

## Test Checkout Locally

Stripe Checkout is in test mode for the MVP. Do not use a real card in test mode.

1. Start the app with `npm run dev`.
2. Sign in with Google or GitHub.
3. Open `/pricing`.
4. Click `Upgrade to Pro` for the $5 Checkout path.
5. Close the modal or click `Maybe later`, then click `Claim $2 Pro` for the founder path.
6. Use Stripe test card `4242 4242 4242 4242` with any future expiry date and any CVC.
7. After Stripe redirects to `/pro/success?session_id=...`, the app verifies the Checkout Session
   server-side and updates the signed-in user's `profiles.is_pro` flag.

## MVP Boundary

This MVP verifies the Stripe Checkout Session on the success return before activating Pro. It does
not yet include webhooks, subscription cancellation sync, billing portal management, or automatic
downgrades after failed renewals.

Post-MVP hardening should add Stripe webhooks for `checkout.session.completed`,
`customer.subscription.updated`, and `customer.subscription.deleted`, then store Stripe customer and
subscription ids in the database.
