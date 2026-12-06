import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { User } from 'firebase/auth';
import {
  auth,
  BOOTSTRAP_ADMIN_EMAIL,
  googleProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from '../lib/firebase';

interface AdminLoginViewProps {
  user: User | null;
  isAdmin: boolean;
  authReady: boolean;
  onBackToStore: () => void;
  onRefreshAdminStatus: () => Promise<void>;
}

export const AdminLoginView: React.FC<AdminLoginViewProps> = ({
  user,
  isAdmin,
  authReady,
  onBackToStore,
  onRefreshAdminStatus,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [copiedUid, setCopiedUid] = useState(false);

  const mapFirebaseAuthError = (err: unknown): string => {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code: unknown }).code)
        : '';
    switch (code) {
      case 'auth/operation-not-allowed':
        return 'Email/Password sign-in is not enabled yet in Firebase Console. Go to Firebase Console -> Authentication -> Sign-in method -> Enable "Email/Password", or use "Continue with Google".';
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Invalid Gmail or password. Please check your credentials and try again.';
      case 'auth/email-already-in-use':
        return 'This Gmail is already registered. Switch to Sign In instead.';
      case 'auth/weak-password':
        return 'Password must be at least 6 characters long.';
      case 'auth/popup-closed-by-user':
        return 'Google sign-in popup was closed before completing login.';
      case 'auth/unauthorized-domain':
        return 'This domain is not authorized in Firebase Auth. Add it under Firebase Console -> Authentication -> Settings -> Authorized domains.';
      default:
        return err instanceof Error ? err.message : 'Authentication failed. Please try again.';
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      if (!cred.user.emailVerified) {
        await sendEmailVerification(cred.user);
        setInfoMsg(
          'Signed in, but your email is not verified yet. A verification link has been sent to your Gmail.'
        );
      }
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      setErrorMsg('Enter your Gmail address first to receive a password reset link.');
      return;
    }
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setInfoMsg(`Password reset email sent to ${email.trim()}.`);
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!user) return;
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);
    try {
      await sendEmailVerification(user);
      setInfoMsg(`Verification email sent to ${user.email}.`);
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleReloadUser = async () => {
    if (!user) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      await user.reload();
      await onRefreshAdminStatus();
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const copyUid = () => {
    if (!user) return;
    navigator.clipboard.writeText(user.uid);
    setCopiedUid(true);
    setTimeout(() => setCopiedUid(false), 2000);
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-6">
        <div className="text-sm font-medium text-[#4b5563]">
          Checking Firebase session...
        </div>
      </div>
    );
  }

  // Signed in, but either email unverified or not an admin yet
  if (user && !isAdmin) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between">
            <img
              src="/assets/aistudio/___________________________1__1898ac0a.png"
              alt="নিবাস উইন্টার ফ্যাশন"
              referrerPolicy="no-referrer"
              className="h-12 w-auto object-contain"
            />
            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4b5563] hover:text-[#f48221] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Storefront
            </button>
          </div>

          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900 space-y-1 leading-relaxed">
              <div className="font-bold text-sm">
                {!user.emailVerified
                  ? 'Email Verification Required'
                  : 'Admin Permission Required'}
              </div>
              <p>
                Signed in as <span className="font-semibold">{user.email}</span>.
              </p>
              {!user.emailVerified ? (
                <p>
                  Please verify your Gmail via the verification link we sent, then click &quot;Check Verification&quot;.
                </p>
              ) : (
                <p>
                  Only the store owner (<span className="font-semibold">{BOOTSTRAP_ADMIN_EMAIL}</span>) or authorized admins can access the admin panel. Share your UID below with the owner to grant access.
                </p>
              )}
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-3 border border-gray-200 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[11px] text-gray-500 font-medium">Your Firebase UID</div>
              <div className="text-xs font-mono text-gray-800 truncate">{user.uid}</div>
            </div>
            <button
              type="button"
              onClick={copyUid}
              className="px-2.5 py-1.5 rounded bg-white border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-100 inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              {copiedUid ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedUid ? 'Copied' : 'Copy'}
            </button>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {errorMsg}
            </div>
          )}
          {infoMsg && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
              {infoMsg}
            </div>
          )}

          <div className="space-y-2.5">
            {!user.emailVerified && (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleResendVerification}
                  className="py-2.5 px-3 rounded-lg border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
                >
                  Resend Link
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleReloadUser}
                  className="py-2.5 px-3 rounded-lg bg-[#f48221] hover:bg-[#e07115] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Check Verification
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => signOut(auth)}
              className="w-full py-2.5 rounded-lg bg-[#062c27] hover:bg-[#094039] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sign Out &amp; Switch Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f6f8] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-[440px] bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8">
        {/* Top Header */}
        <div className="flex items-center justify-between mb-6">
          <img
            src="/assets/aistudio/___________________________1__1898ac0a.png"
            alt="নিবাস উইন্টার ফ্যাশন"
            referrerPolicy="no-referrer"
            className="h-12 w-auto object-contain"
          />
          <button
            type="button"
            onClick={onBackToStore}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#4b5563] hover:text-[#f48221] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Store
          </button>
        </div>

        <div className="mb-5">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#062c27] mb-1">
            <ShieldCheck className="w-4 h-4 text-[#f48221]" />
            Admin Panel Access
          </div>
          <h1 className="text-xl font-bold text-[#111827]">
            নিবাস উইন্টার ফ্যাশন · Admin Login
          </h1>
          <p className="text-xs text-[#6b7280] mt-1">
            Sign in with Google or Gmail &amp; password to manage products, categories, and orders.
          </p>
        </div>

        {/* Continue with Google */}
        <button
          type="button"
          disabled={loading}
          onClick={handleGoogleSignIn}
          className="w-full py-2.5 px-4 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-[#111827] text-sm font-semibold flex items-center justify-center gap-3 transition-colors cursor-pointer disabled:opacity-60"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
            />
          </svg>
          Continue with Google
        </button>

        {/* Divider */}
        <div className="my-5 flex items-center gap-3">
          <div className="flex-1 h-px bg-gray-200" />
          <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">
            or Gmail &amp; Password
          </span>
          <div className="flex-1 h-px bg-gray-200" />
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 leading-relaxed">
            {errorMsg}
          </div>
        )}
        {infoMsg && (
          <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 leading-relaxed">
            {infoMsg}
          </div>
        )}

        {/* Email & Password Form */}
        <form onSubmit={handleEmailAuth} className="space-y-3.5">

          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1">
              Gmail Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@gmail.com"
                className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:border-[#f48221] outline-none"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-[#374151]">
                Password
              </label>
              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-[11px] font-semibold text-[#f48221] hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-gray-300 rounded-lg pl-9 pr-9 py-2 text-sm focus:border-[#f48221] outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-[#f48221] hover:bg-[#e07115] text-white text-sm font-bold transition-colors cursor-pointer disabled:opacity-60"
          >
            {loading ? 'Please wait...' : 'Sign In to Admin Panel'}
          </button>
        </form>
      </div>
    </div>
  );
};
