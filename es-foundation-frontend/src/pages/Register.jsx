import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { apiRequest } from '../api/client';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');

  const [otpSent, setOtpSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const navigate = useNavigate();

  const isValidEmail = (val) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val.trim());

  const handleSendOtp = async () => {
    setError('');
    setInfo('');
    const cleanEmail = email.trim().toLowerCase();

    if (!isValidEmail(cleanEmail)) {
      setError('Valid email address daalo (jaise you@gmail.com).');
      return;
    }

    try {
      setSendingOtp(true);
      const res = await apiRequest('/auth/send-otp', {
        method: 'POST',
        body: JSON.stringify({ email: cleanEmail }),
      });
      setOtpSent(true);
      setEmailVerified(false);
      setInfo(res?.message || `6-digit OTP ${cleanEmail} par bhej diya gaya hai.`);
    } catch (err) {
      setError(err.message || 'OTP bhejne mein problem aayi.');
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    setError('');
    setInfo('');
    const cleanEmail = email.trim().toLowerCase();

    if (!/^\d{6}$/.test(otp.trim())) {
      setError('6-digit OTP sahi se daalo.');
      return;
    }

    try {
      setVerifyingOtp(true);
      await apiRequest('/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({ email: cleanEmail, otp: otp.trim() }),
      });
      setEmailVerified(true);
      setInfo('Email verified! Ab account create kar sakte ho.');
    } catch (err) {
      setEmailVerified(false);
      setError(err.message || 'Invalid or expired OTP.');
    } finally {
      setVerifyingOtp(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    const cleanEmail = email.trim().toLowerCase();

    if (!name.trim()) {
      setError('Apna full name daalo.');
      return;
    }
    if (!isValidEmail(cleanEmail)) {
      setError('Valid email address daalo.');
      return;
    }
    if (!emailVerified) {
      setError('Create Account se pehle email OTP verify karna zaroori hai.');
      return;
    }
    if (password.length < 6) {
      setError('Password kam se kam 6 characters ka hona chahiye.');
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          email: cleanEmail,
          password,
        }),
      });

      if (data?.token) {
        localStorage.setItem('token', data.token);
      }
      localStorage.setItem('currentUser', JSON.stringify(data));
      navigate('/batches');
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full grid grid-cols-1 lg:grid-cols-2 text-white overflow-hidden">
      {/* LEFT PANEL */}
      <div className="relative z-10 flex flex-col justify-between items-center px-8 py-12 min-h-[300px] lg:min-h-screen">
        <div className="h-4" />

        <div className="flex flex-col items-center text-center animate-fade-slide">
          <BrandLogo />
          <p className="mt-6 text-base sm:text-lg text-sky-100/90 font-normal tracking-wide">
            नींव मज़बूत, तो मंज़िल पक्की।
          </p>
        </div>

        <div className="text-xs text-sky-200/40">New Account Registration</div>
      </div>

      {/* RIGHT PANEL */}
      <div className="relative z-10 flex items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-[400px] bg-[#0B1221]/75 backdrop-blur-xl border border-sky-400/15 shadow-[0_20px_60px_rgba(0,0,0,0.65)] rounded-3xl p-8 animate-fade-slide">
          <div className="mb-6">
            <h2
              className="text-3xl font-black text-white"
              style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
            >
              Create account
            </h2>
            <p className="text-sm text-slate-400 mt-1.5">
              Verify your email with OTP to get started.
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
              {error}
            </div>
          )}

          {info && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs">
              {info}
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Yusuf Hanzala"
                className="w-full px-3.5 py-2.5 bg-[#070C17]/80 border border-sky-400/15 rounded-xl text-sm text-white focus:outline-none focus:border-sky-400/60"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Email Address</label>
              <div className="flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setEmailVerified(false);
                  }}
                  placeholder="you@gmail.com"
                  className="flex-1 px-3.5 py-2.5 bg-[#070C17]/80 border border-sky-400/15 rounded-xl text-sm text-white focus:outline-none focus:border-sky-400/60"
                />
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={sendingOtp}
                  className="px-3 py-2.5 rounded-xl bg-sky-400/20 hover:bg-sky-400/30 border border-sky-400/30 text-sky-200 text-xs font-bold whitespace-nowrap cursor-pointer disabled:opacity-50"
                >
                  {sendingOtp ? 'Sending...' : otpSent ? 'Resend' : 'Send OTP'}
                </button>
              </div>
            </div>

            {otpSent && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Email OTP (6 digits)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 6-digit OTP"
                    className="flex-1 px-3.5 py-2.5 bg-[#070C17]/80 border border-sky-400/15 rounded-xl text-sm text-white focus:outline-none focus:border-sky-400/60"
                  />
                  <button
                    type="button"
                    onClick={handleVerifyOtp}
                    disabled={verifyingOtp || emailVerified}
                    className="px-3 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/30 text-emerald-200 text-xs font-bold whitespace-nowrap cursor-pointer disabled:opacity-60"
                  >
                    {emailVerified ? 'Verified ✓' : verifyingOtp ? 'Verifying...' : 'Verify'}
                  </button>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full px-3.5 py-2.5 bg-[#070C17]/80 border border-sky-400/15 rounded-xl text-sm text-white focus:outline-none focus:border-sky-400/60"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 bg-white hover:bg-sky-100 disabled:opacity-60 text-slate-950 font-bold text-sm py-3 rounded-xl transition flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(255,255,255,0.2)] cursor-pointer"
            >
              <span>{loading ? 'Creating Account...' : 'Create Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-400">
            Already have an account?{' '}
            <Link
              to="/login"
              className="text-white font-semibold underline underline-offset-4 hover:text-sky-300"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}