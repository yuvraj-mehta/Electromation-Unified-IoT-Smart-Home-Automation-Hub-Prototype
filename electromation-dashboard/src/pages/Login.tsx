import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setAuthentication } from '../store/deviceSlice';
import { Mail, Lock, Zap, Eye, EyeOff, AlertCircle, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// ── Hardcoded test user ─────────────────────────────────────────────
const TEST_USER = {
  email: 'david@electromation.com',
  password: 'admin123',
};

export default function Login() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [showPassword, setShowPassword] = useState(false);
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);
  const [shake,    setShake]    = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Simulate a brief network delay for realism
    await new Promise(r => setTimeout(r, 700));

    if (
      email.trim().toLowerCase() === TEST_USER.email &&
      password === TEST_USER.password
    ) {
      dispatch(setAuthentication(true));
      navigate('/');
    } else {
      setLoading(false);
      setShake(true);
      setTimeout(() => setShake(false), 600);
      if (!email) {
        setError('Please enter your email address.');
      } else if (!password) {
        setError('Please enter your password.');
      } else {
        setError('Incorrect email or password. Try: david@electromation.com / admin123');
      }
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
      <div className="flex-1 bg-[#2e5bf0] md:bg-[#f8f9fc] flex flex-col">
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
        <div className="bg-[#f8f9fc] flex-1 rounded-t-[32px] md:rounded-none px-6 md:px-10 pt-6 pb-8 flex flex-col md:justify-start md:max-w-lg">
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

          {/* Hint chip */}
          <div className="flex items-center gap-2 text-[0.75rem] text-gray-400 font-medium">
            <span className="px-2.5 py-1 bg-blue-50 text-[#2e5bf0] rounded-full font-semibold">Hint</span>
            david@electromation.com &nbsp;/&nbsp; admin123
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">Email or Phone Number</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                <Mail size={20} />
              </span>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={e => { setEmail(e.target.value); setError(''); }}
                placeholder="david@electromation.com"
                autoComplete="email"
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
                onChange={e => { setPassword(e.target.value); setError(''); }}
                placeholder="Enter password"
                autoComplete="current-password"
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
        
        <div className="relative mt-8 mb-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-4 bg-[#f8f9fc] text-gray-400 text-[0.8125rem] font-medium tracking-wide">Or</span>
          </div>
        </div>

        <div className="space-y-4">
          <button type="button" className="w-full bg-white text-gray-900 rounded-[16px] py-4 flex items-center justify-center gap-3 font-medium soft-shadow border border-gray-100 hover:bg-gray-50 transition-colors text-[0.9375rem]">
             {/* Google G logo simplified mock */}
             <svg width="20" height="20" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
             </svg>
            Continue with Google
          </button>
          
          <button type="button" className="w-full bg-white text-gray-900 rounded-[16px] py-4 flex items-center justify-center gap-3 font-medium soft-shadow border border-gray-100 hover:bg-gray-50 transition-colors text-[0.9375rem]">
            <span className="text-[#1877F2]">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
            </span>
            Continue with Facebook
          </button>
        </div>

        <p className="mt-8 text-center text-[0.8125rem] text-gray-500 pb-2">
          By continuing, you agree to our <button className="text-[#2e5bf0] font-medium mx-1">Terms of Service</button> and <button className="text-[#2e5bf0] font-medium mx-1">Privacy Policy</button>
        </p>
        </div>
      </div>
    </div>
  );
}
