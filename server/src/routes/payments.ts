import { Router } from 'express';
import { PLAN_PRICES_NGN, type Plan } from '@people-flow/shared';

const PAYSTACK_BASE = 'https://api.paystack.co';

interface PaystackInitializeResponse {
  status: boolean;
  message?: string;
  data?: { authorization_url: string; reference: string };
}

interface PaystackVerifyResponse {
  status: boolean;
  data?: { status: string; metadata?: { plan?: Plan } };
}

interface PaystackRefundResponse {
  status: boolean;
  message?: string;
}

function paystackHeaders() {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey) throw new Error('PAYSTACK_SECRET_KEY is not set in server/.env');
  return { Authorization: `Bearer ${secretKey}`, 'Content-Type': 'application/json' };
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Paystack calls occasionally hit a transient DNS/network blip. Retry a
// couple of times with a short backoff before giving up — a real failure
// (bad key, Paystack down) still surfaces after the retries are exhausted.
async function fetchWithRetry(url: string, init: RequestInit, attempts = 3): Promise<Response> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return await fetch(url, init);
    } catch (err) {
      lastError = err;
      console.error(`[paystack] fetch attempt ${attempt}/${attempts} failed:`, err);
      if (attempt < attempts) await delay(attempt * 400);
    }
  }
  throw lastError;
}

export const paymentsRouter = Router();

// Starts a Paystack transaction for the given plan. The amount is looked up
// server-side from PLAN_PRICES_NGN — the client never gets to say how much to
// charge. Returns a hosted checkout URL the client redirects the browser to.
paymentsRouter.post('/paystack/initialize', async (req, res) => {
  const { email, plan } = req.body as { email?: string; plan?: Plan };
  const amountNaira = plan ? PLAN_PRICES_NGN[plan] : undefined;
  if (!email || !amountNaira) {
    return res.status(400).json({ error: 'A valid email and plan are required.' });
  }

  try {
    const response = await fetchWithRetry(`${PAYSTACK_BASE}/transaction/initialize`, {
      method: 'POST',
      headers: paystackHeaders(),
      body: JSON.stringify({
        email,
        amount: amountNaira * 100, // Paystack expects the amount in kobo
        callback_url: `${process.env.CLIENT_URL}/onboarding/plan`,
        metadata: { plan },
      }),
    });
    const data = (await response.json()) as PaystackInitializeResponse;
    if (!data.status || !data.data) {
      return res.status(502).json({ error: data.message ?? 'Could not start payment with Paystack.' });
    }
    res.json({ authorizationUrl: data.data.authorization_url, reference: data.data.reference });
  } catch (err) {
    console.error('[paystack/initialize] gave up after retries:', err);
    res.status(502).json({ error: 'Could not reach Paystack. Please try again.' });
  }
});

// Verifies a transaction server-side using the secret key — this is the step
// that actually confirms money moved. Never trust a "success" the client
// reports on its own; always re-check here.
paymentsRouter.get('/paystack/verify/:reference', async (req, res) => {
  const { reference } = req.params;
  try {
    const response = await fetchWithRetry(`${PAYSTACK_BASE}/transaction/verify/${encodeURIComponent(reference)}`, {
      headers: paystackHeaders(),
    });
    const data = (await response.json()) as PaystackVerifyResponse;
    const verified = Boolean(data.status) && data.data?.status === 'success';
    res.json({ verified, plan: data.data?.metadata?.plan });
  } catch (err) {
    console.error('[paystack/verify] gave up after retries:', err);
    res.status(502).json({ error: 'Could not reach Paystack. Please try again.' });
  }
});

// Refunds a previous transaction — used when onboarding revisits the Plan
// step and pays for a different plan, so the earlier plan's payment doesn't
// just sit uncollected. Called only after the new plan's payment is already
// verified (see docs/api-contract.md's Payments section) — a refund failure
// here must never be allowed to undo or block the plan the user just paid for.
paymentsRouter.post('/paystack/refund', async (req, res) => {
  const { reference } = req.body as { reference?: string };
  if (!reference) {
    return res.status(400).json({ error: 'A transaction reference is required.' });
  }

  try {
    const response = await fetchWithRetry(`${PAYSTACK_BASE}/refund`, {
      method: 'POST',
      headers: paystackHeaders(),
      body: JSON.stringify({ transaction: reference }),
    });
    const data = (await response.json()) as PaystackRefundResponse;
    if (!data.status) {
      console.error(`[paystack/refund] Paystack rejected refund for ${reference}:`, data.message);
      return res.status(502).json({ error: data.message ?? 'Could not refund the previous payment.' });
    }
    // Logged on success too, not just failure — this is the only place to
    // confirm a refund actually fired without digging through the Paystack
    // dashboard (refunds can take a moment to show up there besides).
    console.log(`[paystack/refund] refund requested for ${reference}`);
    res.json({ refunded: true });
  } catch (err) {
    console.error(`[paystack/refund] gave up after retries for ${reference}:`, err);
    res.status(502).json({ error: 'Could not reach Paystack to process the refund.' });
  }
});
