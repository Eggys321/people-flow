import type { Plan } from '@people-flow/shared';

// Unlike the other services, this one is REAL — not mock — because payment
// verification can't be faked client-side without defeating the entire point.
// See docs/adr/0002-real-payments-exception.md.

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';

export interface InitializePaymentResult {
  authorizationUrl: string;
  reference: string;
}

export interface VerifyPaymentResult {
  verified: boolean;
  plan?: Plan;
}

export const paymentService = {
  async initializePaystack(email: string, plan: Plan): Promise<InitializePaymentResult> {
    const response = await fetch(`${API_URL}/api/payments/paystack/initialize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, plan }),
    });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.error ?? 'Could not start payment. Please try again.');
    }
    return response.json();
  },

  async verifyPaystack(reference: string): Promise<VerifyPaymentResult> {
    const response = await fetch(`${API_URL}/api/payments/paystack/verify/${encodeURIComponent(reference)}`);
    if (!response.ok) {
      throw new Error('Could not verify payment. Please contact support if you were charged.');
    }
    return response.json();
  },

  async refundPaystack(reference: string): Promise<{ refunded: boolean }> {
    const response = await fetch(`${API_URL}/api/payments/paystack/refund`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reference }),
    });
    if (!response.ok) {
      throw new Error('Could not refund the previous payment.');
    }
    return response.json();
  },
};
