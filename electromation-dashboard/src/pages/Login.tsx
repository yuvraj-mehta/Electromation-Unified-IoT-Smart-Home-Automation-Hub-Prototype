import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginThunk, clearError } from '../store/authSlice';
import type { AppDispatch, RootState } from '../store/store';
import { Mail, Lock, Zap, Eye, EyeOff, AlertCircle, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchDevices } from '../store/deviceApiSlice';
import { fetchRooms } from '../store/roomSlice';

export default function Login() {
  const navigate  = useNavigate();
  const dispatch  = useDispatch<AppDispatch>();
  const { loading, error, isAuthenticated } = useSelector((s: RootState) => s.auth);

  const [showPassword, setShowPassword] = useState(false);
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [shake,    setShake]    = useState(false);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) navigate('/', { replace: true });
  }, [isAuthenticated, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(clearError());
    const result = await dispatch(loginThunk({ email: email.trim(), password }));
    if (loginThunk.rejected.match(result)) {
      setShake(true);
      setTimeout(() => setShake(false), 600);
    } else {
      // Pre-load rooms and devices after login
      dispatch(fetchDevices());
      dispatch(fetchRooms());
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* ── Brand panel — desktop left side ─────────────────────────── */}
      <div className="hidden md:flex md:w-1/2 lg:w-[55%] bg-[#2e5bf0] flex-col justify-between p-12 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full translate-y-1/3 -translate-x-1/4" />
        {/* Logo */}
        <div className="flex items-center gap-3 relative z-10">
          <div className="w-10 h-10 border-2 border-[#ffdb4d] rounded-full flex items-center justify-center">
            <Zap size={18} fill="#ffdb4d" className="text-[#ffdb4d]" />
          </div>
          <span className="font-bold tracking-wide text-white text-[1.125rem]">Electromations</span>
        </div>
        {/* Headline */}
        <div className="relative z-10">
          <h2 className="text-white text-[2.625rem] font-bold leading-tight mb-4">Control your home,<br />from anywhere.</h2>
          <p className="text-blue-200 text-base leading-relaxed">Smart home management made simple. Control lights, locks, cameras and more from one dashboard.</p>
          <div className="flex gap-4 mt-8">
            {['Lights', 'Security', 'Climate', 'Energy'].map(f => (
              <span key={f} className="px-4 py-2 bg-white/15 rounded-full text-white text-[0.8125rem] font-medium backdrop-blur-sm">{f}</span>
            ))}
          </div>
        </div>
        {/* Footer */}
        <p className="text-blue-300 text-[0.8125rem] relative z-10">© 2026 Electromations. All rights reserved.</p>
      </div>

      {/* ── Form panel ───────────────────────────────────────────────── */}
      <div className="flex-1 bg-[#2e5bf0] md:bg-[#EEF0F8] flex flex-col">
        {/* Mobile-only brand header */}
        <div className="md:hidden px-7 pt-14 pb-8 text-white">
          <div className="flex items-center gap-2 mb-8">
            <div className="w-8 h-8 border-2 border-[#ffdb4d] rounded-full flex items-center justify-center">
              <Zap size={16} fill="#ffdb4d" className="text-[#ffdb4d]" />
            </div>
            <span className="font-semibold tracking-wide text-base">Electromations</span>
          </div>
          <h1 className="text-[2.125rem] font-bold mb-2 leading-tight tracking-tight">Get Started now</h1>
          <p className="text-blue-100/90 text-[0.9375rem]">Manage your home from anywhere</p>
        </div>

        {/* Desktop-only form header */}
        <div className="hidden md:block px-10 pt-10 pb-2">
          <h1 className="text-[1.875rem] font-bold text-gray-900 mb-1">Welcome back</h1>
          <p className="text-gray-500 text-[0.9375rem]">Sign in to your account to continue</p>
        </div>

        {/* Form sheet */}
        <div className="bg-[#EEF0F8] flex-1 rounded-t-[32px] md:rounded-none px-6 md:px-10 pt-6 pb-8 flex flex-col md:justify-start md:max-w-lg">
          {/* Toggle Pill */}
          <div className="flex bg-[#eef2f9] rounded-full p-1 mb-8">
            <button className="flex-1 py-3 bg-white shadow-sm rounded-full text-center text-[0.9375rem] font-medium text-gray-900 transition-all">
              Login
            </button>
            <Link to="/signup" className="flex-1 py-3 text-center text-[0.9375rem] font-medium text-gray-500 rounded-full hover:text-gray-700 transition-all">
              Sign Up
            </Link>
          </div>

          {/* Form Inputs */}
          <motion.form
            onSubmit={handleLogin}
            className="space-y-5"
            animate={shake ? { x: [0, -10, 10, -8, 8, -4, 0] } : {}}
            transition={{ duration: 0.5 }}
          >
            {/* Error banner */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-600 rounded-2xl px-4 py-3 text-[0.8125rem] font-medium"
                >
                  <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">Email Address</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                  <Mail size={20} />
                </span>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={e => { setEmail(e.target.value); dispatch(clearError()); }}
                  placeholder="yuvraj@electromation.com"
                  autoComplete="email"
                  required
                  className="w-full bg-[#e6ebf4] border border-transparent rounded-[16px] py-4 pl-12 pr-4 text-[0.9375rem] text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#2e5bf0]/50 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">Password</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                  <Lock size={20} />
                </span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => { setPassword(e.target.value); dispatch(clearError()); }}
                  placeholder="Enter password"
                  autoComplete="current-password"
                  required
                  className="w-full bg-[#e6ebf4] border border-transparent rounded-[16px] py-4 pl-12 pr-12 text-[0.9375rem] text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#2e5bf0]/50 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Options */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input type="checkbox" className="w-[18px] h-[18px] rounded-[4px] border-2 border-gray-300 text-[#2e5bf0] focus:ring-[#2e5bf0] cursor-pointer" />
                <span className="text-gray-500 text-sm font-medium">Remember me</span>
              </label>
              <button type="button" className="text-[#2e5bf0] text-sm font-medium">Forgot Password?</button>
            </div>

            <button
              id="login-submit"
              type="submit"
              disabled={loading}
              className="w-full bg-[#2e5bf0] text-white rounded-[16px] py-4 flex items-center justify-center gap-2 font-medium mt-6 shadow-[0_8px_20px_rgba(46,91,240,0.25)] hover:bg-blue-700 transition-colors text-base disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <><Loader2 size={20} className="animate-spin" /> Signing in...</>
              ) : 'Login'}
            </button>
          </motion.form>

          <p className="mt-8 text-center text-[0.8125rem] text-gray-500 pb-2">
            By continuing, you agree to our <button className="text-[#2e5bf0] font-medium mx-1">Terms of Service</button> and <button className="text-[#2e5bf0] font-medium mx-1">Privacy Policy</button>
          </p>
        </div>
      </div>
    </div>
  );
}
