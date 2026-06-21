# The Wishing Well

A simple site where visitors pay $5 to toss a coin and post a wish to a public wall.

## How it works

1. Visitor writes a wish and clicks "Toss a coin — $5"
2. They're sent to **Stripe Checkout** (a page hosted by Stripe — you never touch card numbers)
3. Stripe charges the card and sends your site a **webhook** confirming payment
4. Only then does the wish get marked "public" and show up on the wall

The webhook step matters: it's what stops someone from posting a free wish by faking
the "payment succeeded" page without actually paying.

---

## Step-by-step deployment (first time, ~30-45 minutes)

### 1. Create a Stripe account
Go to https://stripe.com and sign up. You can start in **test mode** (default) and
switch to live mode later once everything works.

Once in your dashboard:
- Go to **Developers → API keys**
- Copy the **Secret key** (starts with `sk_test_...`). You'll need this in step 5.

Leave the webhook step for now — you'll set that up in step 6, after your site has a URL.

### 2. Create a GitHub account (if you don't have one)
Go to https://github.com and sign up. It's free.

### 3. Put this code on GitHub
You can do this entirely in the browser, no command line needed:
1. On GitHub, click **New repository**. Name it `wishing-well`. Keep it Private if you like. Click **Create repository**.
2. On the new repo page, click **uploading an existing file**.
3. Drag in every file and folder from this project (everything I built for you).
4. Click **Commit changes**.

(If you're comfortable with git/terminal, the usual `git init && git add . && git commit && git push` works too.)

### 4. Create a Vercel account and import the project
1. Go to https://vercel.com and sign up using your GitHub account (this makes step 4 one-click).
2. Click **Add New → Project**.
3. Select your `wishing-well` repo and click **Import**.
4. Don't click Deploy yet — first go to the **Environment Variables** section on this same screen.

### 5. Add your environment variables in Vercel
Add these (Project Settings → Environment Variables, or the import screen):

| Name | Value |
|---|---|
| `STRIPE_SECRET_KEY` | the `sk_test_...` key from step 1 |
| `ADMIN_PASSWORD` | a long password of your choosing, for the `/admin` page |
| `NEXT_PUBLIC_SITE_URL` | leave blank for now, you'll fill this in after first deploy |

Now click **Deploy**. Vercel will build the site. It'll fail or half-work right now because
the database and webhook aren't connected yet — that's expected, keep going.

Once deployed, copy your site's URL (something like `https://wishing-well-yourname.vercel.app`)
and go back into Environment Variables to set `NEXT_PUBLIC_SITE_URL` to that exact URL (no
trailing slash). Redeploy (Vercel → Deployments → ⋯ → Redeploy) after adding it.

### 6. Add a database (Vercel Postgres)
1. In your Vercel project, go to the **Storage** tab.
2. Click **Create Database → Postgres**. Follow the prompts (free tier is fine to start).
3. Once created, click **Connect Project** and select your `wishing-well` project.
   This automatically adds the `POSTGRES_URL` and related env vars for you — you don't
   type these yourself.
4. Redeploy your project once more so it picks up the new database variables
   (Deployments → ⋯ → Redeploy).

### 7. Initialize the database table
You need to run one command once to create the `wishes` table. Easiest way without a
terminal: in Vercel, go to **Storage → your database → Query** tab, and paste this SQL
directly, then run it:

```sql
CREATE TABLE IF NOT EXISTS wishes (
  id SERIAL PRIMARY KEY,
  wish_text TEXT NOT NULL,
  stripe_session_id TEXT UNIQUE NOT NULL,
  amount_cents INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status TEXT NOT NULL DEFAULT 'pending'
);

CREATE INDEX IF NOT EXISTS idx_wishes_status_created
ON wishes (status, created_at DESC);
```

(If you do have a terminal and prefer it: `npm install` then `npm run db:init` does the
same thing, using the `scripts/init-db.js` file already in this project.)

### 8. Set up the Stripe webhook
Now that your site has a real URL:
1. In Stripe Dashboard, go to **Developers → Webhooks → Add endpoint**.
2. Endpoint URL: `https://your-site.vercel.app/api/webhook` (use your real domain)
3. Select event: **checkout.session.completed**
4. Click **Add endpoint**.
5. Click into the new endpoint and copy the **Signing secret** (starts with `whsec_...`).
6. Back in Vercel, add a new env var: `STRIPE_WEBHOOK_SECRET` = that value.
7. Redeploy once more.

### 9. Test it
With Stripe still in **test mode**, use Stripe's test card to try a real run-through:
- Card number: `4242 4242 4242 4242`
- Any future expiry date, any 3-digit CVC, any ZIP

Make a wish, pay with the test card, and confirm it shows up on your wall after a few
seconds.

### 10. Go live
When you're happy with everything:
1. In Stripe, toggle from **Test mode** to **Live mode** (top right of the dashboard).
2. Get your **live** secret key (Developers → API keys, in live mode) and replace
   `STRIPE_SECRET_KEY` in Vercel with it.
3. Repeat the webhook step (step 8) in live mode — test and live webhooks are separate —
   and update `STRIPE_WEBHOOK_SECRET` with the live signing secret.
4. Redeploy. Real cards will now be charged for real, and the money lands in your Stripe
   balance, which you set to pay out to your bank account from **Settings → Payouts** in Stripe.

---

## Changing things later

- **Coin price**: edit `COIN_PRICE_CENTS` in `lib/stripe.ts` (it's in cents, so `500` = $5.00).
- **Max wish length**: edit `MAX_LEN` in `app/page.tsx` and `MAX_WISH_LENGTH` in
  `app/api/checkout/route.ts` (keep both the same number).
- **Colors / look**: `tailwind.config.js` has all the named colors (`well.coin`, `well.dark`, etc.)

## Removing a wish

Go to `https://your-site.vercel.app/admin` and enter the password you set as
`ADMIN_PASSWORD`. You'll see every wish (including ones still pending payment),
with a **Remove** button on each. Removing a wish deletes it permanently from the
database and the public wall right away.

Treat your admin password like any other password — anyone who has it can delete
wishes, so don't share it or reuse a password from another account.

## Costs to expect

- Vercel free tier: free for this scale of traffic.
- Vercel Postgres free tier: free up to a generous storage/row limit, fine for wishes.
- Stripe: takes its standard processing fee per transaction (around 2.9% + $0.30 in the
  US as of writing — check stripe.com/pricing for current rates) on top of whatever you charge.
