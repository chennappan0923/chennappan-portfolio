import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ALLOWED_ADMIN_EMAIL, AuthService } from '../../core/auth/auth.service';
import { SeoService } from '../../core/services/seo.service';
import { IconComponent } from '../../shared/components/icon.component';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, IconComponent],
  template: `
    <div class="login-shell">
      <div class="card login-card">
        <div class="login-head">
          <span class="mono badge">ADMIN ACCESS</span>
          <h1>Portfolio Console Sign-In</h1>
          <p>Protected by Firebase Authentication and server-verified administrator claims.</p>
        </div>

        @if (auth.authError()) {
          <div class="alert alert-danger">
            <app-icon name="alert-circle" [size]="18" />
            <span>{{ auth.authError() }}</span>
          </div>
        }

        @if (resetFeedback()) {
          <div class="alert" [class.alert-success]="resetFeedback()!.ok" [class.alert-danger]="!resetFeedback()!.ok">
            <app-icon [name]="resetFeedback()!.ok ? 'check' : 'alert-circle'" [size]="18" />
            <span>{{ resetFeedback()!.message }}</span>
          </div>
        }

        <form [formGroup]="form" (ngSubmit)="onEmailLogin()" class="login-form" novalidate>
          <div class="form-group">
            <label for="admin-email" class="form-label">Administrator Email</label>
            <input
              id="admin-email"
              type="email"
              class="form-control"
              formControlName="email"
              placeholder="chennaoct111020@gmail.com"
              autocomplete="email"
            />
          </div>

          <div class="form-group">
            <label for="admin-password" class="form-label">Password</label>
            <input
              id="admin-password"
              [type]="showPassword() ? 'text' : 'password'"
              class="form-control"
              formControlName="password"
              placeholder="Enter password"
              autocomplete="current-password"
            />
          </div>

          <div class="form-helpers">
            <button type="button" class="text-btn" (click)="showPassword.set(!showPassword())">
              <app-icon [name]="showPassword() ? 'eye-off' : 'eye'" [size]="14" />
              <span>{{ showPassword() ? 'Hide password' : 'Show password' }}</span>
            </button>
            <button type="button" class="text-btn" (click)="onForgotPassword()">
              Reset password
            </button>
          </div>

          <button type="submit" class="btn btn-primary" [disabled]="auth.authLoading()">
            {{ auth.authLoading() ? 'Verifying...' : 'Sign In with Email' }}
          </button>
        </form>

        <div class="divider"><span>or</span></div>

        <button
          type="button"
          class="btn btn-secondary"
          [disabled]="auth.authLoading()"
          (click)="onGoogleLogin()"
        >
          <span>Continue with Google</span>
        </button>

        <div class="login-foot">
          <a routerLink="/" class="back-home">
            <app-icon name="arrow-left" [size]="15" />
            <span>Return to Public Portfolio</span>
          </a>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .login-shell {
        min-height: 100dvh;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: var(--space-4);
        background: var(--bg-primary);
      }
      .login-card {
        width: min(440px, 100%);
        display: flex;
        flex-direction: column;
        gap: var(--space-4);
      }
      .login-head h1 {
        margin: var(--space-2) 0 var(--space-1);
        font-size: var(--text-2xl);
      }
      .login-head p {
        margin: 0;
        font-size: var(--text-sm);
        color: var(--text-secondary);
      }
      .badge {
        display: inline-block;
        padding: 0.2rem 0.55rem;
        border-radius: var(--radius-sm);
        background: var(--accent-primary-soft);
        color: var(--accent-primary);
        font-size: 0.7rem;
        font-weight: 700;
      }
      .login-form {
        display: flex;
        flex-direction: column;
        gap: var(--space-4);
      }
      .form-helpers {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .text-btn {
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
        background: none;
        border: none;
        padding: 0;
        font-size: var(--text-xs);
        color: var(--text-secondary);
      }
      .text-btn:hover {
        color: var(--accent-primary);
      }
      .divider {
        display: flex;
        align-items: center;
        gap: var(--space-3);
        color: var(--text-muted);
        font-size: var(--text-xs);
      }
      .divider::before,
      .divider::after {
        content: '';
        flex: 1;
        height: 1px;
        background: var(--border-subtle);
      }
      .login-foot {
        padding-top: var(--space-2);
        border-top: 1px solid var(--border-subtle);
        text-align: center;
      }
      .back-home {
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
        font-size: var(--text-xs);
        color: var(--text-secondary);
      }
    `
  ]
})
export class AdminLoginComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);

  readonly showPassword = signal(false);
  readonly resetFeedback = signal<{ ok: boolean; message: string } | null>(null);

  readonly form = this.fb.nonNullable.group({
    email: [ALLOWED_ADMIN_EMAIL, [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  ngOnInit(): void {
    this.seo.updatePageMeta({
      title: 'Admin Sign-In | Chennappan Portfolio',
      description: 'Private administrator console login.',
      path: '/admin/login',
      noIndex: true
    });
  }

  async onEmailLogin(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { email, password } = this.form.getRawValue();
    const ok = await this.auth.signInWithEmail(email, password);
    if (ok) {
      this.redirectAfterLogin();
    }
  }

  async onGoogleLogin(): Promise<void> {
    const ok = await this.auth.signInWithGoogle();
    if (ok) {
      this.redirectAfterLogin();
    }
  }

  async onForgotPassword(): Promise<void> {
    const email = this.form.controls.email.value;
    const res = await this.auth.requestPasswordReset(email);
    this.resetFeedback.set(res);
  }

  private redirectAfterLogin(): void {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/admin';
    void this.router.navigateByUrl(returnUrl.startsWith('/admin') ? returnUrl : '/admin');
  }
}
