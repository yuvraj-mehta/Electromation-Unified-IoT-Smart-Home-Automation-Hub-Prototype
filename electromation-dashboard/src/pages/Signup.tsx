import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { signupThunk, clearError } from '../store/authSlice';
import type { AppDispatch, RootState } from '../store/store';
import { Mail, Lock, Zap, User, Eye, EyeOff, AlertCircle, Code } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Signup() {
  const navigate    = useNavigate();
  const dispatch    = useDispatch<AppDispatch>();
  const loading     = useSelector((s: RootState) => s.auth.loading);
  const serverError = useSelector((s: RootState) => s.auth.error);
  const isAuth      = useSelector((s: RootState) => s.auth.isAuthenticated);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm,  setShowConfirm]  = useState(false);
  const [firstname,    setFirstname]    = useState('');
  const [lastname,     setLastname]     = useState('');
  const [email,        setEmail]        = useState('');
  const [password,     setPassword]     = useState('');
  const [confirm,      setConfirm]      = useState('');
  const [localError,   setLocalError]   = useState('');

  // Redirect once authenticated
  useEffect(() => { if (isAuth) navigate('/'); }, [isAuth, navigate]);

  const error = localError || serverError || '';

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    dispatch(clearError());

    if (!firstname.trim()) { setLocalError('Please enter your first name.'); return; }
    if (!email.trim())     { setLocalError('Please enter your email address.'); return; }
    if (password.length < 6) { setLocalError('Password must be at least 6 characters.'); return; }
    if (password !== confirm) { setLocalError("Passwords don't match."); return; }

    await dispatch(signupThunk({
      firstname: firstname.trim(),
      lastname:  lastname.trim() || undefined,
      email:     email.trim().toLowerCase(),
      password,
    }));
  };

  return (
    <div className="min-h-screen flex">
      {/* Brand panel — desktop only */}
      <div className="hidden md:flex md:w-1/2 lg:w-[55%] bg-[#2e5bf0] flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full translate-y-1/3 -translate-x-1/4" />
        <div className="flex items-center gap-3 relative z-10">
          <div className="w-10 h-10 border-2 border-[#ffdb4d] rounded-full flex items-center justify-center">
            <Zap size={18} fill="#ffdb4d" className="text-[#ffdb4d]" />
          </div>
          <span className="font-bold tracking-wide text-white text-[1.125rem]">Electromations</span>
        </div>
        <div className="relative z-10">
          <h2 className="text-white text-[2.625rem] font-bold leading-tight mb-4">Join the smart<br />home revolution.</h2>
          <p className="text-blue-200 text-base leading-relaxed">Get started for free. No credit card required. Connect your first device in minutes.</p>
          <div className="flex gap-4 mt-8">
            {['Free Plan', 'Easy Setup', 'Secure', 'Always On'].map(f => (
              <span key={f} className="px-4 py-2 bg-white/15 rounded-full text-white text-[0.8125rem] font-medium backdrop-blur-sm">{f}</span>
            ))}
          </div>
        </div>
        <div className="flex gap-4 items-center relative z-10 pt-4 border-t border-white/10">
          <p className="text-blue-300 text-[0.8125rem]">© 2026 Electromations. All rights reserved.</p>
          <span className="w-1 h-1 rounded-full bg-blue-300/30" />
          <Link to="/developer" target="_blank" className="text-blue-200 hover:text-white transition-colors text-[0.8125rem] font-medium">Developer Documentation</Link>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex-1 bg-[#2e5bf0] md:bg-[#EEF0F8] flex flex-col">
        {/* Mobile-only header */}
        <div className="md:hidden px-7 pt-14 pb-8 text-white">
          <div className="flex items-center gap-2 mb-8">
            <div className="w-8 h-8 border-2 border-[#ffdb4d] rounded-full flex items-center justify-center">
              <Zap size={16} fill="#ffdb4d" className="text-[#ffdb4d]" />
            </div>
            <span className="font-semibold tracking-wide text-base">Electromations</span>
          </div>
          <h1 className="text-[2.125rem] font-bold mb-2 leading-tight tracking-tight">Create Account</h1>
          <p className="text-blue-100/90 text-[0.9375rem]">Join thousands of smart home users</p>
        </div>

        {/* Desktop header */}
        <div className="hidden md:block px-10 pt-10 pb-2">
          <h1 className="text-[1.875rem] font-bold text-gray-900 mb-1">Create your account</h1>
          <p className="text-gray-500 text-[0.9375rem]">Start managing your smart home today</p>
        </div>

        {/* Form sheet */}
        <div className="bg-[#EEF0F8] flex-1 rounded-t-[32px] md:rounded-none px-6 md:px-10 pt-6 pb-8 flex flex-col md:justify-start md:max-w-lg">
          {/* Toggle Pill */}
          <div className="flex bg-[#eef2f9] rounded-full p-1.5 mb-6">
            <Link to="/login" className="flex-1 py-3 text-center text-[0.9375rem] font-medium text-gray-500 rounded-full hover:text-gray-700 transition-all">
              Login
            </Link>
            <button className="flex-1 py-3 bg-white shadow-sm rounded-full text-center text-[0.9375rem] font-bold text-gray-900 transition-all">
              Sign Up
            </button>
          </div>

          {/* Scrollable form */}
          <div className="overflow-y-auto pb-8 flex-1 scrollbar-hide">
            <motion.form onSubmit={handleSignup} className="space-y-4">

              {/* Error banner */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
                    className="flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-600 rounded-2xl px-4 py-3 text-[0.8125rem] font-medium"
                  >
                    <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                    {error}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* First Name */}
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-1.5">First Name <span className="text-red-400">*</span></label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"><User size={20} /></span>
                  <input type="text" value={firstname} onChange={e => { setFirstname(e.target.value); setLocalError(''); dispatch(clearError()); }}
                    placeholder="First name"
                    className="w-full bg-white border border-gray-200 rounded-[14px] py-4 pl-12 pr-4 text-[0.9375rem] text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-medium" />
                </div>
              </div>

              {/* Last Name */}
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-1.5">Last Name <span className="text-gray-400 text-xs">(optional)</span></label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"><User size={20} /></span>
                  <input type="text" value={lastname} onChange={e => setLastname(e.target.value)}
                    placeholder="Last name"
                    className="w-full bg-white border border-gray-200 rounded-[14px] py-4 pl-12 pr-4 text-[0.9375rem] text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-medium" />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-1.5">Email Address <span className="text-red-400">*</span></label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"><Mail size={20} /></span>
                  <input type="email" value={email} onChange={e => { setEmail(e.target.value); setLocalError(''); dispatch(clearError()); }}
                    placeholder="you@example.com"
                    className="w-full bg-white border border-gray-200 rounded-[14px] py-4 pl-12 pr-4 text-[0.9375rem] text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-medium" />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-1.5">Password <span className="text-red-400">*</span></label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"><Lock size={20} /></span>
                  <input type={showPassword ? 'text' : 'password'} value={password}
                    onChange={e => { setPassword(e.target.value); setLocalError(''); dispatch(clearError()); }}
                    placeholder="Min. 6 characters"
                    className="w-full bg-white border border-gray-200 rounded-[14px] py-4 pl-12 pr-12 text-[0.9375rem] text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-medium" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-1.5">Confirm Password <span className="text-red-400">*</span></label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"><Lock size={20} /></span>
                  <input type={showConfirm ? 'text' : 'password'} value={confirm}
                    onChange={e => { setConfirm(e.target.value); setLocalError(''); dispatch(clearError()); }}
                    placeholder="Repeat your password"
                    className="w-full bg-white border border-gray-200 rounded-[14px] py-4 pl-12 pr-12 text-[0.9375rem] text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-medium" />
                  <button type="button" onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                    {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading}
                className="w-full bg-[#2e5bf0] disabled:opacity-70 text-white rounded-[16px] py-4 flex items-center justify-center gap-2 font-medium shadow-[0_8px_20px_rgba(46,91,240,0.25)] hover:bg-blue-700 transition-colors text-base mt-8">
                {loading ? (
                  <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                ) : null}
                {loading ? 'Creating account...' : 'Sign Up'}
              </button>
            </motion.form>

            <div className="mt-8 flex flex-col items-center gap-2 pb-2">
              <p className="text-center text-[0.8125rem] text-gray-500">
                By continuing, you agree to our <button className="text-[#2e5bf0] font-medium mx-1">Terms of Service</button> and <button className="text-[#2e5bf0] font-medium mx-1">Privacy Policy</button>
              </p>
              <Link to="/developer" target="_blank" className="flex items-center gap-1.5 text-[#2e5bf0] text-[0.8125rem] font-semibold hover:underline">
                <Code size={14} />
                Documentation & API Portal
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
