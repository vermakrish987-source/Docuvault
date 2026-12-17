import React, { useState } from 'react';
import {
  Shield,
  Lock,
  Mail,
  User,
  AlertCircle,
  Eye,
  EyeOff,
  LogIn,
  UserPlus,
  ArrowLeft,
  ArrowRight,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthLanding() {
  // Page mode: 'landing' (interactive 1st page matching reference template), 'signin' (Sign In view), 'signup' (Sign Up view)
  const [view, setView] = useState('landing');

  // Sign In form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Sign Up form state
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // General state
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, register } = useAuth();

  const handleSignInSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!loginEmail.trim()) {
      setError('Please enter your registered email or username.');
      return;
    }
    if (!loginPassword) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);
    try {
      await login(loginEmail.trim(), loginPassword);
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUpSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim()) {
      setError('Username is required for your account.');
      return;
    }
    if (!name.trim()) {
      setError('Please provide your full name.');
      return;
    }
    if (!registerEmail.trim()) {
      setError('Please provide a valid email address.');
      return;
    }
    if (!registerPassword) {
      setError('Please enter a password.');
      return;
    }
    if (registerPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (registerPassword !== confirmPassword) {
      setError('Passwords do not match. Please verify your password.');
      return;
    }

    setLoading(true);
    try {
      await register(name.trim(), registerEmail.trim(), registerPassword, username.trim());
    } catch (err) {
      setError(err.response?.data?.message || 'Account registration failed.');
    } finally {
      setLoading(false);
    }
  };

  // Helper for password eye hold-to-see
  const createHoldProps = (setter) => ({
    onMouseDown: () => setter(true),
    onMouseUp: () => setter(false),
    onMouseLeave: () => setter(false),
    onTouchStart: () => setter(true),
    onTouchEnd: () => setter(false),
    onClick: (e) => {
      e.preventDefault();
      setter((prev) => !prev);
    }
  });

  // ==========================================
  // VIEW 1: BESPOKE LANDING PAGE (REFERENCE TEMPLATE)
  // ==========================================
  if (view === 'landing') {
    return (
      <div className="relative min-h-screen w-full bg-[#050606] text-zinc-100 flex flex-col justify-between selection:bg-[#00e575] selection:text-black overflow-x-hidden font-sans">
        
        {/* 1. Volumetric Green Ambient Glow in Center/Depth */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[550px] bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-emerald-500/15 via-teal-950/20 to-transparent blur-[140px] pointer-events-none" />
        <div className="absolute top-1/4 left-1/3 w-[500px] h-[350px] bg-emerald-400/10 blur-[100px] pointer-events-none" />

        {/* 2. Ethereal Neon Green Light Ribbon / Streak (SVG Vector Art matching reference image) */}
        <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
          <svg
            className="w-full h-full object-cover"
            viewBox="0 0 1440 900"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              <linearGradient id="neonGradient" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#00e575" stopOpacity="0" />
                <stop offset="25%" stopColor="#10b981" stopOpacity="0.3" />
                <stop offset="50%" stopColor="#00e575" stopOpacity="0.9" />
                <stop offset="75%" stopColor="#34d399" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#059669" stopOpacity="0" />
              </linearGradient>
              <filter id="ribbonGlowWide" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="35" result="glow1" />
                <feGaussianBlur stdDeviation="15" result="glow2" />
                <feMerge>
                  <feMergeNode in="glow1" />
                  <feMergeNode in="glow2" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="coreGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="4" result="glow" />
                <feMerge>
                  <feMergeNode in="glow" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Diffuse Outer Ambient Beam */}
            <path
              d="M 280 820 C 480 680, 520 420, 680 340 C 820 270, 780 480, 660 560 C 560 620, 480 500, 560 400 C 640 300, 840 260, 1150 480"
              stroke="#00e575"
              strokeWidth="28"
              strokeLinecap="round"
              opacity="0.12"
              filter="url(#ribbonGlowWide)"
            />

            {/* Glowing Mid-tier Neon Ribbon */}
            <path
              d="M 320 800 C 500 660, 530 430, 680 350 C 810 280, 770 470, 670 540 C 580 600, 510 490, 580 400 C 650 310, 820 280, 1100 470"
              stroke="url(#neonGradient)"
              strokeWidth="8"
              strokeLinecap="round"
              opacity="0.75"
              filter="url(#ribbonGlowWide)"
            />

            {/* Intense Razor Core Beam */}
            <path
              d="M 340 790 C 510 650, 540 435, 680 355 C 800 285, 760 460, 680 530 C 600 590, 530 480, 590 400 C 650 320, 810 290, 1080 465"
              stroke="#e6fffa"
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity="0.95"
              filter="url(#coreGlow)"
            />
          </svg>
        </div>

        {/* 3. Isometric 3D Perspective Grid on Lower Left (Exact spatial depth from reference) */}
        <div
          className="absolute -bottom-16 -left-20 w-[640px] h-[480px] pointer-events-none z-0 opacity-40"
          style={{
            transform: 'perspective(650px) rotateX(66deg) rotateZ(-24deg)',
            transformOrigin: 'bottom left'
          }}
        >
          <div
            className="w-full h-full"
            style={{
              backgroundImage: `
                linear-gradient(to right, rgba(0, 229, 117, 0.45) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(0, 229, 117, 0.45) 1px, transparent 1px)
              `,
              backgroundSize: '42px 42px',
              maskImage: 'radial-gradient(ellipse 90% 80% at 20% 80%, black 30%, transparent 85%)',
              WebkitMaskImage: 'radial-gradient(ellipse 90% 80% at 20% 80%, black 30%, transparent 85%)'
            }}
          />
        </div>

        {/* ========================================================= */}
        {/* TOP NAVBAR (Exact Editorial Navigation from Reference) */}
        {/* ========================================================= */}
        <header className="relative z-20 w-full px-6 sm:px-12 lg:px-16 pt-6 sm:pt-8 pb-4 flex items-center justify-between gap-4 shrink-0">
          {/* Left: Minimalist Neon Green Monogram + Nav Index Items */}
          <div className="flex items-center gap-6 lg:gap-12 shrink-0">
            {/* Custom Modern Geometric 'D' Logo */}
            <button
              onClick={() => { setView('landing'); }}
              className="group flex items-center gap-3 cursor-pointer select-none"
            >
              <div className="relative flex items-center justify-center">
                <svg className="h-8 w-8 text-[#00e575] drop-shadow-[0_0_12px_rgba(0,229,117,0.7)] transition-transform duration-300 group-hover:scale-105" viewBox="0 0 32 32" fill="none">
                  {/* Outer modern geometric curve */}
                  <path d="M5 4h11a13 13 0 0 1 13 13v0a13 13 0 0 1-13 13H5V4z" fill="#00e575" />
                  {/* Inner cut creating bold modern mark */}
                  <path d="M11 10h5a7 7 0 0 1 7 7v0a7 7 0 0 1-7 7h-5V10z" fill="#050606" />
                </svg>
              </div>
              <span className="font-mono font-bold text-xs tracking-wider text-zinc-300 hidden sm:inline">
                DOCUVAULT
              </span>
            </button>

            {/* Editorial Index Links: — 01 PROTOCOL, etc. */}
            <nav className="hidden lg:flex items-center gap-6 text-[11px] font-mono tracking-wider text-zinc-400">
              <span className="hover:text-[#00e575] transition-colors cursor-pointer select-none">
                <span className="text-zinc-600 mr-1">— 01</span> PROTOCOL
              </span>
              <span className="hover:text-[#00e575] transition-colors cursor-pointer select-none">
                <span className="text-zinc-600 mr-1">— 02</span> ENCLAVE
              </span>
              <span className="hover:text-[#00e575] transition-colors cursor-pointer select-none">
                <span className="text-zinc-600 mr-1">— 03</span> ENCRYPTION
              </span>
              <span className="hover:text-[#00e575] transition-colors cursor-pointer select-none">
                <span className="text-zinc-600 mr-1">— 04</span> STORAGE
              </span>
            </nav>
          </div>

          {/* Right: Editorial Meta & Fast Action Buttons */}
          <div className="flex items-center gap-4 sm:gap-6 shrink-0">
            <div className="hidden xl:flex flex-col text-right font-mono text-[11px] leading-snug tracking-wider text-zinc-400">
              <span className="text-zinc-300">SECURE@DOCUVAULT.IO</span>
              <span className="text-zinc-500">CLD // 10 GB QUOTA</span>
            </div>

            {/* Minimalist Action Buttons */}
            <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
              <button
                onClick={() => { setView('signin'); setError(''); }}
                className="rounded-full border border-zinc-700/80 bg-zinc-950/70 backdrop-blur-md px-4 sm:px-5 py-2 text-xs font-mono font-medium text-zinc-200 hover:text-white hover:border-[#00e575]/70 hover:shadow-[0_0_15px_rgba(0,229,117,0.25)] transition-all active:scale-95 cursor-pointer"
              >
                SIGN IN
              </button>
              <button
                onClick={() => { setView('signup'); setError(''); }}
                className="rounded-full bg-[#00e575] text-black px-4 sm:px-5 py-2 text-xs font-mono font-bold hover:bg-[#15f58c] hover:shadow-[0_0_20px_rgba(0,229,117,0.5)] transition-all active:scale-95 cursor-pointer"
              >
                SIGN UP
              </button>
            </div>
          </div>
        </header>

        {/* ========================================================= */}
        {/* MAIN BODY: CENTERED HERO WORDMARK & EDITORIAL SHOWCASE */}
        {/* ========================================================= */}
        <main className="relative z-10 flex-1 flex flex-col justify-center items-center text-center px-4 sm:px-8 lg:px-16 py-8 sm:py-12 max-w-5xl w-full mx-auto my-auto">
          
          {/* Typographic Descriptors Badge */}
          <div className="mb-4 sm:mb-6 inline-flex flex-wrap items-center justify-center gap-2 sm:gap-3 rounded-full border border-zinc-800/80 bg-zinc-950/70 backdrop-blur-md px-4 sm:px-5 py-1.5 font-mono text-[10px] sm:text-xs tracking-widest uppercase text-zinc-400 shadow-sm">
            <span className="text-[#00e575] font-semibold">ZERO KNOWLEDGE</span>
            <span className="text-zinc-600 hidden sm:inline">•</span>
            <span className="text-zinc-300">ENCRYPTED CLOUD ENCLAVE</span>
            <span className="text-zinc-600 hidden sm:inline">•</span>
            <span className="text-zinc-400">10 GB DEDICATED STORAGE</span>
          </div>

          {/* GIANT BOLD WORDMARK: DOCUVAULT _ (Centered with zero text overlap) */}
          <div className="w-full select-none flex justify-center items-center my-2 sm:my-3">
            <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-[7.5rem] font-black tracking-tight sm:tracking-tighter text-white uppercase leading-none inline-flex items-center justify-center flex-nowrap">
              <span>DOCUVAULT</span>
              {/* Glowing neon green block underscore / cursor */}
              <span className="inline-block w-4 sm:w-8 md:w-12 lg:w-16 h-2 sm:h-3 md:h-4 lg:h-5 bg-[#00e575] ml-2 sm:ml-4 shadow-[0_0_25px_#00e575] animate-pulse shrink-0" />
            </h1>
          </div>

          {/* Status Badge + Year */}
          <div className="mt-5 sm:mt-6 flex flex-wrap items-center justify-center gap-3 text-xs font-mono tracking-wider">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#00e575]/30 bg-[#00e575]/10 px-3 py-1 text-zinc-300">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00e575] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00e575] shadow-[0_0_8px_#00e575]"></span>
              </span>
              <span className="text-[10px] sm:text-[11px] uppercase tracking-widest text-[#00e575] font-semibold">
                ACTIVE ENCLAVE // 10 GB QUOTA
              </span>
            </div>
            <span className="text-zinc-500 text-[11px]">© 2026</span>
          </div>

          {/* Editorial Description */}
          <p className="mt-4 sm:mt-6 text-xs sm:text-sm md:text-base text-zinc-400 leading-relaxed font-normal max-w-2xl mx-auto px-2">
            Precision cloud document storage engineered for uncompromising privacy. 
            Every file is sealed with AES-256 encryption, verified under zero-knowledge integrity, 
            and backed by a dedicated 10 GB quota per user.
          </p>

          {/* Centered Pill Action Buttons */}
          <div className="mt-6 sm:mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <button
              onClick={() => { setView('signin'); setError(''); }}
              className="rounded-full border border-zinc-600 hover:border-[#00e575] bg-zinc-950/80 hover:bg-zinc-900 px-6 sm:px-8 py-3 text-xs font-mono tracking-wider uppercase text-zinc-200 hover:text-white transition-all duration-300 hover:shadow-[0_0_20px_rgba(0,229,117,0.3)] active:scale-95 cursor-pointer flex items-center gap-2"
            >
              <span>ACCESS VAULT</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#00e575]" />
            </button>

            <button
              onClick={() => { setView('signup'); setError(''); }}
              className="rounded-full bg-[#00e575] hover:bg-[#15f58c] text-black px-6 sm:px-8 py-3 text-xs font-mono font-bold tracking-wider uppercase transition-all duration-300 shadow-[0_0_25px_rgba(0,229,117,0.4)] active:scale-95 cursor-pointer"
            >
              CREATE ACCOUNT
            </button>
          </div>

        </main>

        {/* Minimal Editorial Footer Line */}
        <footer className="relative z-10 w-full px-6 sm:px-12 lg:px-16 py-4 border-t border-zinc-900/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] font-mono text-zinc-500 shrink-0">
          <div>DOCUVAULT // SECURE DOCUMENT REPOSITORY</div>
          <div className="flex gap-4">
            <span>AES-256-GCM</span>
            <span>ZERO-LEAK</span>
          </div>
        </footer>

      </div>
    );
  }

  // ==========================================
  // VIEW 2: DEDICATED SIGN IN ONLY PAGE
  // ==========================================
  if (view === 'signin') {
    return (
      <div className="min-h-screen w-full bg-[#050606] text-zinc-100 flex flex-col justify-center items-center p-4 relative overflow-hidden selection:bg-[#00e575] selection:text-black">
        {/* Ambient Gradient Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[550px] bg-emerald-500/10 blur-[140px] pointer-events-none rounded-full" />

        <div className="relative z-10 w-full max-w-md rounded-2xl border border-zinc-800/90 bg-zinc-950/80 p-8 shadow-2xl backdrop-blur-2xl">
          {/* Back to Home Button */}
          <button
            onClick={() => { setView('landing'); setError(''); }}
            className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-[#00e575] transition-colors mb-6 group cursor-pointer font-mono"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            <span>← Back to Overview</span>
          </button>

          {/* Header */}
          <div className="flex flex-col items-center text-center mb-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#00e575]/15 border border-[#00e575]/30 text-[#00e575] shadow-xl shadow-[#00e575]/10 mb-3">
              <LogIn className="h-6 w-6 stroke-[2.5]" />
            </div>
            <h2 className="text-xl font-bold tracking-tight text-white">Sign In to Vault</h2>
            <p className="text-xs text-zinc-400 mt-1">Enter your credentials to access your secure storage</p>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-400" />
              <div className="flex-1">
                <span className="font-semibold block mb-0.5">Authentication Failed</span>
                <span>{error}</span>
              </div>
            </div>
          )}

          {/* Sign In Form */}
          <form onSubmit={handleSignInSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5 font-mono">
                Email Address or Username
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  required
                  placeholder="name@example.com or username"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 py-2.5 pl-9 pr-3 text-xs text-zinc-100 placeholder-zinc-600 focus:border-[#00e575] focus:outline-none focus:ring-1 focus:ring-[#00e575] transition-colors"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium text-zinc-300 font-mono">
                  Password
                </label>
                <span className="text-[11px] text-zinc-500 font-mono">
                  Hold 👁 to peek
                </span>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  type={showLoginPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 py-2.5 pl-9 pr-10 text-xs text-zinc-100 placeholder-zinc-600 focus:border-[#00e575] focus:outline-none focus:ring-1 focus:ring-[#00e575] transition-colors"
                />
                <button
                  type="button"
                  {...createHoldProps(setShowLoginPassword)}
                  title="Hold to reveal password"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-[#00e575] select-none cursor-pointer transition-colors p-1"
                >
                  {showLoginPassword ? <Eye className="h-4 w-4 text-[#00e575]" /> : <EyeOff className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#00e575] hover:bg-[#15f58c] py-2.5 text-xs font-mono font-bold text-black shadow-lg shadow-[#00e575]/25 transition-all active:scale-[0.99] disabled:opacity-50 mt-2 flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogIn className="h-4 w-4 stroke-[2.5]" />
              <span>{loading ? 'VERIFYING CREDENTIALS...' : 'SIGN IN TO VAULT'}</span>
            </button>
          </form>

          {/* Switch to Sign Up */}
          <div className="mt-6 pt-5 border-t border-zinc-800/80 text-center text-xs text-zinc-400">
            Don't have an account yet?{' '}
            <button
              type="button"
              onClick={() => { setView('signup'); setError(''); }}
              className="font-semibold text-[#00e575] hover:underline transition-colors ml-1 cursor-pointer"
            >
              Sign Up for 10 GB
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // VIEW 3: DEDICATED SIGN UP ONLY PAGE
  // ==========================================
  return (
    <div className="min-h-screen w-full bg-[#050606] text-zinc-100 flex flex-col justify-center items-center p-4 relative overflow-hidden selection:bg-[#00e575] selection:text-black">
      {/* Ambient Gradient Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[600px] bg-emerald-500/10 blur-[140px] pointer-events-none rounded-full" />

      <div className="relative z-10 w-full max-w-md rounded-2xl border border-zinc-800/90 bg-zinc-950/80 p-8 shadow-2xl backdrop-blur-2xl">
        {/* Back to Home Button */}
        <button
          onClick={() => { setView('landing'); setError(''); }}
          className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-[#00e575] transition-colors mb-6 group cursor-pointer font-mono"
        >
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          <span>← Back to Overview</span>
        </button>

        {/* Header */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#00e575]/15 border border-[#00e575]/30 text-[#00e575] shadow-xl shadow-[#00e575]/10 mb-3">
            <UserPlus className="h-6 w-6 stroke-[2.5]" />
          </div>
          <h2 className="text-xl font-bold tracking-tight text-white">Create Vault Account</h2>
          <p className="text-xs text-zinc-400 mt-1">Claim your dedicated 10 GB secure storage quota</p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-300">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-400" />
            <div className="flex-1">
              <span className="font-semibold block mb-0.5">Registration Failed</span>
              <span>{error}</span>
            </div>
          </div>
        )}

        {/* Sign Up Form */}
        <form onSubmit={handleSignUpSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1 font-mono">
              Username <span className="text-[#00e575]">*</span>
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                required
                placeholder="e.g. john_doe"
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-zA-Z0-9_-]/g, ''))}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 py-2.5 pl-9 pr-3 text-xs text-zinc-100 placeholder-zinc-600 focus:border-[#00e575] focus:outline-none focus:ring-1 focus:ring-[#00e575] transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1 font-mono">
              Full Name <span className="text-[#00e575]">*</span>
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                required
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 py-2.5 pl-9 pr-3 text-xs text-zinc-100 placeholder-zinc-600 focus:border-[#00e575] focus:outline-none focus:ring-1 focus:ring-[#00e575] transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1 font-mono">
              Email Address <span className="text-[#00e575]">*</span>
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="email"
                required
                placeholder="name@example.com"
                value={registerEmail}
                onChange={(e) => setRegisterEmail(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 py-2.5 pl-9 pr-3 text-xs text-zinc-100 placeholder-zinc-600 focus:border-[#00e575] focus:outline-none focus:ring-1 focus:ring-[#00e575] transition-colors"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-medium text-zinc-300 font-mono">
                Password <span className="text-[#00e575]">*</span>
              </label>
              <span className="text-[10px] text-zinc-500 font-mono">
                Hold 👁 to peek
              </span>
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type={showRegisterPassword ? 'text' : 'password'}
                required
                minLength={6}
                placeholder="Min. 6 characters"
                value={registerPassword}
                onChange={(e) => setRegisterPassword(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 py-2.5 pl-9 pr-10 text-xs text-zinc-100 placeholder-zinc-600 focus:border-[#00e575] focus:outline-none focus:ring-1 focus:ring-[#00e575] transition-colors"
              />
              <button
                type="button"
                {...createHoldProps(setShowRegisterPassword)}
                title="Hold to reveal password"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-[#00e575] select-none cursor-pointer transition-colors p-1"
              >
                {showRegisterPassword ? <Eye className="h-4 w-4 text-[#00e575]" /> : <EyeOff className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-medium text-zinc-300 font-mono">
                Confirm Password <span className="text-[#00e575]">*</span>
              </label>
              <span className="text-[10px] text-zinc-500 font-mono">
                Hold 👁 to peek
              </span>
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                required
                minLength={6}
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 py-2.5 pl-9 pr-10 text-xs text-zinc-100 placeholder-zinc-600 focus:border-[#00e575] focus:outline-none focus:ring-1 focus:ring-[#00e575] transition-colors"
              />
              <button
                type="button"
                {...createHoldProps(setShowConfirmPassword)}
                title="Hold to reveal password"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-[#00e575] select-none cursor-pointer transition-colors p-1"
              >
                {showConfirmPassword ? <Eye className="h-4 w-4 text-[#00e575]" /> : <EyeOff className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#00e575] hover:bg-[#15f58c] py-2.5 text-xs font-mono font-bold text-black shadow-lg shadow-[#00e575]/25 transition-all active:scale-[0.99] disabled:opacity-50 mt-3 flex items-center justify-center gap-2 cursor-pointer"
          >
            <UserPlus className="h-4 w-4 stroke-[2.5]" />
            <span>{loading ? 'CREATING ACCOUNT...' : 'REGISTER & CLAIM 10 GB'}</span>
          </button>
        </form>

        {/* Switch to Sign In */}
        <div className="mt-5 pt-4 border-t border-zinc-800/80 text-center text-xs text-zinc-400">
          Already registered?{' '}
          <button
            type="button"
            onClick={() => { setView('signin'); setError(''); }}
            className="font-semibold text-[#00e575] hover:underline transition-colors ml-1 cursor-pointer"
          >
            Sign In to Vault
          </button>
        </div>
      </div>
    </div>
  );
}
