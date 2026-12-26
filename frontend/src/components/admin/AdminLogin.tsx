import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  Lock,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { portfolioApi } from '../../utils/api';
import { INPUT_CLASS, LABEL_CLASS, PRIMARY_BTN_CLASS } from './adminTypes';

export function AdminLogin() {
  const { data, auth, authLoading, applyAuthSuccess, navigate } = usePortfolio();

  const [mode, setMode] = useState<'login' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [recoveryNote, setRecoveryNote] = useState('');

  useEffect(() => {
    if (!authLoading && auth.authenticated) {
      navigate('/admin', { replace: true });
    }
  }, [authLoading, auth.authenticated, navigate]);

  const handleLoginSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await portfolioApi.login({
        email: email.trim(),
        password,
        rememberMe,
      });
      applyAuthSuccess(res.token, res.user);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setRecoveryNote('');
    setSubmitting(true);
    try {
      const res = await portfolioApi.forgotPassword(email.trim());
      setRecoveryNote(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col">
      <header className="border-b border-white/[0.06] px-5 sm:px-8 h-16 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="font-display font-bold text-sm sm:text-base tracking-tight text-white hover:text-blue-400 transition-colors"
        >
          {data.site_settings.logoText || 'DEVPORTFOLIO'}
        </button>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Portfolio</span>
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center p-5 sm:p-8">
        <div className="w-full max-w-md rounded-2xl border border-white/[0.1] bg-[#101014] p-6 sm:p-8 shadow-2xl">
          {authLoading ? (
            <div className="flex flex-col items-center justify-center py-12 text-zinc-400 gap-3">
              <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
              <p className="text-sm">Checking authentication status...</p>
            </div>
          ) : mode === 'forgot' ? (
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-500/30 bg-blue-500/10 text-blue-400 mb-4">
                <Lock className="w-5 h-5" />
              </div>
              <h1 className="font-display text-2xl font-semibold text-white tracking-[-0.02em]">
                Password Recovery
              </h1>
              <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
                Enter your administrator email address for recovery instructions.
              </p>

              <form onSubmit={handleForgotSubmit} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="forgot-email" className={LABEL_CLASS}>
                    Email Address
                  </label>
                  <input
                    id="forgot-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@yourdomain.com"
                    className={INPUT_CLASS}
                  />
                </div>

                {error && (
                  <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300">
                    {error}
                  </p>
                )}

                {recoveryNote && (
                  <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 px-3.5 py-3 text-sm text-blue-100 leading-relaxed">
                    {recoveryNote}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className={PRIMARY_BTN_CLASS + ' w-full'}
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Get Recovery Instructions</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                    setRecoveryNote('');
                  }}
                  className="w-full py-2 text-sm text-zinc-400 hover:text-white transition-colors"
                >
                  Back to Admin Sign In
                </button>
              </form>
            </div>
          ) : (
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-500/30 bg-blue-500/10 text-blue-400 mb-4">
                <Lock className="w-5 h-5" />
              </div>
              <h1 className="font-display text-2xl font-semibold text-white tracking-[-0.02em]">
                Admin Login
              </h1>
              <p className="mt-2 text-sm text-zinc-400">
                Sign in to manage content, projects, messages, and site settings.
              </p>

              <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="login-email" className={LABEL_CLASS}>
                    Email Address
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    required
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@yourdomain.com"
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="login-password" className="text-xs font-medium text-zinc-300">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        setError('');
                      }}
                      className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className={INPUT_CLASS + ' pr-10'}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-white"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <label className="flex items-center gap-2 text-sm text-zinc-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-white/[0.2] bg-[#09090b] text-blue-600 focus:ring-blue-500"
                  />
                  <span>Remember Me</span>
                </label>

                {error && (
                  <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className={PRIMARY_BTN_CLASS + ' w-full'}
                  data-testid="admin-login-submit"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Sign In</span>
                </button>
              </form>

              <p className="mt-5 text-center text-xs text-zinc-500">
                Authorized administrators only. Public registration is disabled.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
