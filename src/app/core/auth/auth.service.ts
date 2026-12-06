import { Injectable, computed, inject, signal } from '@angular/core';
import {
  GoogleAuthProvider,
  User,
  onIdTokenChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut
} from 'firebase/auth';
import { FirebaseClientService } from '../services/firebase-client.service';

export const ALLOWED_ADMIN_EMAIL = 'chennaoct111020@gmail.com';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly fb = inject(FirebaseClientService);

  readonly currentUser = signal<User | null>(null);
  readonly isAdmin = signal<boolean>(false);
  readonly authInitialized = signal<boolean>(false);
  readonly authLoading = signal<boolean>(false);
  readonly authError = signal<string | null>(null);

  readonly isAuthenticatedAdmin = computed(
    () =>
      this.authInitialized() &&
      this.currentUser() !== null &&
      (this.currentUser()?.email ?? '').toLowerCase() === ALLOWED_ADMIN_EMAIL &&
      this.currentUser()?.emailVerified === true &&
      this.isAdmin()
  );

  private initResolve: (() => void) | null = null;
  readonly readyPromise: Promise<void>;

  constructor() {
    this.readyPromise = new Promise<void>((resolve) => {
      this.initResolve = resolve;
    });

    onIdTokenChanged(this.fb.auth, async (user) => {
      this.currentUser.set(user);
      if (user && (user.email ?? '').toLowerCase() === ALLOWED_ADMIN_EMAIL && user.emailVerified) {
        try {
          const tokenResult = await user.getIdTokenResult();
          this.isAdmin.set(tokenResult.claims['admin'] === true);
        } catch {
          this.isAdmin.set(false);
        }
      } else {
        this.isAdmin.set(false);
      }

      this.authInitialized.set(true);
      if (this.initResolve) {
        this.initResolve();
        this.initResolve = null;
      }
    });
  }

  async signInWithEmail(email: string, password: string): Promise<boolean> {
    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedEmail !== ALLOWED_ADMIN_EMAIL) {
      this.authError.set(`Access restricted: only ${ALLOWED_ADMIN_EMAIL} is permitted to sign in.`);
      return false;
    }

    this.authLoading.set(true);
    this.authError.set(null);
    try {
      const credential = await signInWithEmailAndPassword(this.fb.auth, normalizedEmail, password);
      const tokenResult = await credential.user.getIdTokenResult(true);
      const adminClaim = tokenResult.claims['admin'] === true;
      const verified = credential.user.emailVerified;
      this.isAdmin.set(adminClaim && verified);

      if (!adminClaim || !verified) {
        const reasons: string[] = [];
        if (!adminClaim) reasons.push('missing server admin claim');
        if (!verified) reasons.push('email not marked verified');
        this.authError.set(
          `Signed in, but access was denied (${reasons.join(' & ')}). Run scripts/set-admin-claim.mjs to set admin: true and emailVerified: true.`
        );
        await signOut(this.fb.auth);
        return false;
      }
      return true;
    } catch (err: unknown) {
      this.authError.set(this.mapAuthError(err));
      return false;
    } finally {
      this.authLoading.set(false);
    }
  }

  async signInWithGoogle(): Promise<boolean> {
    this.authLoading.set(true);
    this.authError.set(null);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account', login_hint: ALLOWED_ADMIN_EMAIL });
      const credential = await signInWithPopup(this.fb.auth, provider);
      const email = (credential.user.email ?? '').toLowerCase();

      if (email !== ALLOWED_ADMIN_EMAIL) {
        this.authError.set(`Access restricted: only ${ALLOWED_ADMIN_EMAIL} is permitted.`);
        await signOut(this.fb.auth);
        return false;
      }

      const tokenResult = await credential.user.getIdTokenResult(true);
      const adminClaim = tokenResult.claims['admin'] === true;
      this.isAdmin.set(adminClaim);

      if (!adminClaim) {
        this.authError.set(
          'Google sign-in succeeded, but this account is not authorized as an administrator.'
        );
        await signOut(this.fb.auth);
        return false;
      }
      return true;
    } catch (err: unknown) {
      this.authError.set(this.mapAuthError(err));
      return false;
    } finally {
      this.authLoading.set(false);
    }
  }

  async requestPasswordReset(email: string): Promise<{ ok: boolean; message: string }> {
    if (!email.trim()) {
      return { ok: false, message: 'Enter your administrator email address first.' };
    }
    try {
      await sendPasswordResetEmail(this.fb.auth, email.trim());
      return {
        ok: true,
        message: 'If an administrator account exists for that email, a password reset link has been sent.'
      };
    } catch (err: unknown) {
      return { ok: false, message: this.mapAuthError(err) };
    }
  }

  async logout(): Promise<void> {
    await signOut(this.fb.auth);
    this.isAdmin.set(false);
  }

  private mapAuthError(err: unknown): string {
    const code = (err as { code?: string })?.code ?? '';
    switch (code) {
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Invalid email or password.';
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      case 'auth/too-many-requests':
        return 'Too many failed attempts. Please wait a few minutes before retrying.';
      case 'auth/popup-closed-by-user':
        return 'Google sign-in popup was closed before completing.';
      case 'auth/network-request-failed':
        return 'Network error while contacting Firebase Authentication.';
      default:
        return 'Authentication failed. Please check your credentials and Firebase setup.';
    }
  }
}
