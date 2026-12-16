import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, X, CheckCircle2 } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { apiRequest } from '../api/client';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Forgot Password Modal State
  const [forgotOpen, setForgotOpen] = useState(false);
  const [mode, setMode] = useState('otp'); // 'otp' | 'direct'
  const [step, setStep] = useState(1); // 1 = email (for otp), 2 = otp + new password
  const [resetEmail, setResetEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState('');
  const [resetSuccess, setResetSuccess] = useState('');

  const navigate = useNavigate();

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });

      localStorage.setItem('token', data.token);
      localStorage.setItem('currentUser', JSON.stringify(data));
      navigate('/batches');
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const openForgotModal = () => {
    setResetEmail(email.trim().toLowerCase());
    setOtp('');
    setNewPassword('');
    setConfirmPassword('');
    setStep(1);
    setResetError('');
    setResetSuccess('');
    setForgotOpen(true);
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setResetError('');
    setResetSuccess('');

    if (!resetEmail.trim()) {
      setResetError('Please enter your registered email.');
      return;
    }

    try {
      setResetLoading(true);
      const data = await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: resetEmail.trim().toLowerCase() }),
      });
      setResetSuccess(data?.message || 'OTP sent to your email.');
      setStep(2);
    } catch (err) {
      setResetError(err.message || 'Could not send OTP.');
    } finally {
      setResetLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setResetError('');
    setResetSuccess('');

    if (mode === 'otp' && !otp.trim()) {
      setResetError('Please enter the OTP.');
      return;
    }
    if (newPassword.length < 6) {
      setResetError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setResetError('Passwords do not match.');
      return;
    }

    try {
      setResetLoading(true);
      const payload =
        mode === 'otp'
          ? {
              email: resetEmail.trim().toLowerCase(),
              otp: otp.trim(),
              newPassword,
            }
          : {
              email: resetEmail.trim().toLowerCase(),
              newPassword,
            };

      const data = await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      setResetSuccess(data?.message || 'Password updated. You can now sign in.');
      setEmail(resetEmail.trim().toLowerCase());
      setTimeout(() => {
        setForgotOpen(false);
      }, 1300);
    } catch (err) {
      setResetError(err.message || 'Failed to reset password.');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full grid grid-cols-1 lg:grid-cols-2 text-white overflow-hidden selection:bg-sky-400 selection:text-slate-950">
      {/* LEFT SIDE */}
      <div className="relative z-10 flex flex-col justify-between items-center px-8 py-12 min-h-[340px] lg:min-h-screen">
        <div className="h-4" />

        <div className="flex flex-col items-center text-center animate-fade-slide">
          <BrandLogo />
          <p className="mt-6 text-base sm:text-lg text-sky-100/90 font-normal tracking-wide">
            नींव मज़बूत, तो मंज़िल पक्की।
          </p>
        </div>

        <div className="text-xs text-sky-200/40 tracking-wider">
          Student &amp; Faculty Portal
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="relative z-10 flex items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-[400px] bg-[#0B1221]/75 backdrop-blur-xl border border-sky-400/15 shadow-[0_20px_60px_rgba(0,0,0,0.65)] rounded-3xl p-8 animate-fade-slide">
          <div className="mb-7">
            <h2
              className="text-3xl font-black text-white tracking-tight"
              style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
            >
              Welcome back
            </h2>
            <p className="text-sm text-slate-400 mt-1.5">
              Log in with your email and password to continue.
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs leading-relaxed">
              {error}
            </div>
          )}

          <form onSubmit={handlePasswordLogin} className="space-y-4 animate-fade-slide">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Email address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 bg-[#070C17]/80 border border-sky-400/15 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400/60 transition"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium text-slate-300">
                  Password
                </label>
                <button
                  type="button"
                  onClick={openForgotModal}
                  className="text-xs font-semibold text-sky-300 hover:text-sky-200 transition cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>

              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-3.5 py-2.5 pr-10 bg-[#070C17]/80 border border-sky-400/15 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400/60 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 bg-white hover:bg-sky-100 disabled:opacity-60 text-slate-950 font-bold text-sm py-3 rounded-xl transition flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(255,255,255,0.2)] cursor-pointer active:scale-[0.99]"
            >
              <span>{loading ? 'Signing In...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 text-center space-y-4">
            <p className="text-xs text-slate-400">
              New user?{' '}
              <Link
                to="/register"
                className="text-white font-semibold underline underline-offset-4 hover:text-sky-300"
              >
                Create account
              </Link>
            </p>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              By continuing you agree to our{' '}
              <span className="text-slate-400 hover:underline cursor-pointer">Terms</span> and{' '}
              <span className="text-slate-400 hover:underline cursor-pointer">Privacy Policy</span>.
            </p>
          </div>
        </div>
      </div>

      {/* FORGOT PASSWORD MODAL */}
      {forgotOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#04070E]/80 backdrop-blur-md px-4">
          <div className="w-full max-w-[410px] rounded-3xl bg-[#0B1221] border border-sky-400/20 p-6 sm:p-7 shadow-[0_24px_65px_rgba(0,0,0,0.75)] relative">
            <button
              type="button"
              onClick={() => setForgotOpen(false)}
              aria-label="Close modal"
              className="absolute top-5 right-5 w-8 h-8 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3
              className="text-2xl font-black text-white tracking-tight"
              style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
            >
              Reset password
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Recover access to your E.S. Foundation Classes account.
            </p>

            {/* Mode Switch */}
            <div className="mt-4 grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#070C17] border border-sky-400/15 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setMode('otp');
                  setStep(1);
                  setResetError('');
                  setResetSuccess('');
                }}
                className={`py-1.5 rounded-lg transition cursor-pointer ${
                  mode === 'otp'
                    ? 'bg-white text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Email OTP
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('direct');
                  setResetError('');
                  setResetSuccess('');
                }}
                className={`py-1.5 rounded-lg transition cursor-pointer ${
                  mode === 'direct'
                    ? 'bg-white text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Direct Reset
              </button>
            </div>

            {resetError && (
              <div className="mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs leading-relaxed">
                {resetError}
              </div>
            )}

            {resetSuccess && (
              <div className="mt-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{resetSuccess}</span>
              </div>
            )}

            {mode === 'otp' && step === 1 ? (
              <form onSubmit={handleSendOtp} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Registered email
                  </label>
                  <input
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 bg-[#070C17]/80 border border-sky-400/15 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400/60 transition"
                  />
                </div>

                <button
                  type="submit"
                  disabled={resetLoading}
                  className="w-full bg-white hover:bg-sky-100 disabled:opacity-60 text-slate-950 font-bold text-sm py-2.5 rounded-xl transition cursor-pointer"
                >
                  {resetLoading ? 'Sending OTP...' : 'Send OTP'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPassword} className="mt-4 space-y-3.5">
                {mode === 'direct' && (
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Registered email
                    </label>
                    <input
                      type="email"
                      required
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 bg-[#070C17]/80 border border-sky-400/15 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400/60 transition"
                    />
                  </div>
                )}

                {mode === 'otp' && (
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      6-Digit OTP ({resetEmail})
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder="Enter OTP"
                      className="w-full px-3.5 py-2.5 bg-[#070C17]/80 border border-sky-400/15 rounded-xl text-sm text-white tracking-widest placeholder:tracking-normal placeholder-slate-500 focus:outline-none focus:border-sky-400/60 transition"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    New password
                  </label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full px-3.5 py-2.5 bg-[#070C17]/80 border border-sky-400/15 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400/60 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Confirm new password
                  </label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full px-3.5 py-2.5 bg-[#070C17]/80 border border-sky-400/15 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400/60 transition"
                  />
                </div>

                <div className="pt-1 flex items-center gap-2">
                  {mode === 'otp' && (
                    <button
                      type="button"
                      onClick={() => {
                        setStep(1);
                        setResetError('');
                        setResetSuccess('');
                      }}
                      className="px-3.5 py-2.5 rounded-xl bg-[#070C17] border border-sky-400/15 text-xs font-semibold text-slate-300 hover:text-white transition cursor-pointer"
                    >
                      Change Email
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={resetLoading}
                    className="flex-1 bg-white hover:bg-sky-100 disabled:opacity-60 text-slate-950 font-bold text-sm py-2.5 rounded-xl transition cursor-pointer"
                  >
                    {resetLoading ? 'Updating...' : 'Update Password'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}