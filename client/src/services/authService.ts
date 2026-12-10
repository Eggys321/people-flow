import type { AuthSession, User } from '@people-flow/shared';
import { DEMO_ACCOUNTS, db, genId } from '@/mocks/db';
import { delay } from './delay';

// Re-exported so pages never import mocks/db directly — mock data only flows
// through the service layer, per ADR-0001.
export { DEMO_ACCOUNTS };

// Mock implementation of docs/api-contract.md's Auth section. Function
// signatures match what the real fetch calls to /api/auth/* will look like —
// when server/ exists, only the bodies below change.

const SESSION_KEY = 'peopleflow_session';

function saveSession(session: AuthSession) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export interface SignUpInput {
  fullName: string;
  email: string;
  password: string;
}

export const authService = {
  async signUp({ fullName, email, password }: SignUpInput): Promise<{ pendingUserId: string }> {
    await delay();
    if (db.findUserByEmail(email)) {
      throw new Error('An account with this email already exists.');
    }
    const pending = db.createPendingSignup(fullName, email, password);
    // eslint-disable-next-line no-console
    console.info(`[mock email] Verification code for ${email}: ${pending.code}`);
    return { pendingUserId: pending.id };
  },

  async verifyEmail({ pendingUserId, code }: { pendingUserId: string; code: string }): Promise<AuthSession> {
    await delay();
    const pending = db.findPendingSignup(pendingUserId);
    if (!pending) throw new Error('Signup session expired. Please sign up again.');
    if (pending.code !== code) throw new Error('Incorrect code. Please try again.');
    const user = db.completeSignup(pendingUserId);
    if (!user) throw new Error('Could not complete signup.');
    const session: AuthSession = { user: db.toPublicUser(user), token: genId('token') };
    saveSession(session);
    return session;
  },

  async resendCode(pendingUserId: string): Promise<{ success: true }> {
    await delay(300);
    const pending = db.regenerateCode(pendingUserId);
    if (!pending) throw new Error('Signup session expired. Please sign up again.');
    // eslint-disable-next-line no-console
    console.info(`[mock email] New verification code for ${pending.email}: ${pending.code}`);
    return { success: true };
  },

  async login({ email, password }: { email: string; password: string }): Promise<AuthSession> {
    await delay();
    const user = db.findUserByEmail(email);
    if (!user || user.password !== password) {
      throw new Error('Incorrect email or password.');
    }
    const session: AuthSession = { user: db.toPublicUser(user), token: genId('token') };
    saveSession(session);
    return session;
  },

  async forgotPassword(_email: string): Promise<{ success: true }> {
    await delay();
    // Mock: always succeeds — never reveal whether the email exists.
    return { success: true };
  },

  async logout(): Promise<void> {
    await delay(150);
    localStorage.removeItem(SESSION_KEY);
  },

  getSession(): AuthSession | null {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as AuthSession) : null;
  },

  updateSessionUser(user: User) {
    const session = authService.getSession();
    if (!session) return;
    saveSession({ ...session, user });
  },
};
