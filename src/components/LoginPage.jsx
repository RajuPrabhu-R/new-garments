import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Check } from 'lucide-react';

export default function LoginPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const displayName =
      tab === 'register' && firstName.trim()
        ? `${firstName.trim()} ${lastName.trim()}`.trim()
        : email.split('@')[0];
    try {
      localStorage.setItem(
        'garments_user_profile_v1',
        JSON.stringify({ name: displayName, email: email.trim(), phone: '' })
      );
    } catch {
      // ignore storage errors
    }
    setSubmitted(true);
    window.setTimeout(() => {
      navigate('/account');
    }, 1200);
  };

  return (
    <main className="relative min-h-screen bg-black text-white overflow-hidden">
      {/* Ambient dark editorial background matching Represent /account/login */}
      <div className="pointer-events-none absolute inset-0">
        <img
          src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?fm=jpg&q=80&w=1800&auto=format&fit=crop"
          alt=""
          className="h-full w-full object-cover opacity-35 grayscale"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/60 to-black/90" />
      </div>

      {/* Centered Prestige Auth Container (max-width 468px) */}
      <div className="relative z-10 max-w-[468px] mx-auto pt-32 pb-16 px-4 md:px-0">
        {/* Centered 50x50 Emblem */}
        <div className="mx-auto h-[50px] w-[50px] rounded-[6px] border border-white/25 bg-black/40 backdrop-blur-md flex items-center justify-center font-serif-rsv italic font-bold text-[24px] tracking-tight">
          G
        </div>

        {/* Tab Switcher: LOG IN | REGISTER */}
        <div className="flex flex-row items-center justify-between my-12 px-4 sm:px-0">
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setSubmitted(false);
            }}
            className={`w-1/2 py-2 text-[14px] leading-[20px] font-medium uppercase text-center border-b transition-all duration-300 cursor-pointer ${
              tab === 'login'
                ? 'border-white text-white'
                : 'border-white/30 text-white/54 hover:text-white/80'
            }`}
          >
            Log in
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('register');
              setSubmitted(false);
            }}
            className={`w-1/2 py-2 text-[14px] leading-[20px] font-medium uppercase text-center border-b transition-all duration-300 cursor-pointer ${
              tab === 'register'
                ? 'border-white text-white'
                : 'border-white/30 text-white/54 hover:text-white/80'
            }`}
          >
            Register
          </button>
        </div>

        {/* Form Container */}
        <div className="max-w-[512px] mb-[81px] m-auto px-4">
          {submitted ? (
            <div className="py-12 text-center space-y-4">
              <div className="mx-auto flex h-11 w-11 items-center justify-center border border-white/30 bg-white/10 backdrop-blur-md">
                <Check size={18} strokeWidth={1.6} />
              </div>
              <p className="text-[14px] font-medium uppercase tracking-[0.06em]">
                {tab === 'login' ? 'Signed In' : 'Account Created'}
              </p>
              <p className="text-[12px] text-white/60">
                Redirecting you to your account dashboard...
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-1">
              {tab === 'register' && (
                <>
                  <div className="py-3 border-b border-[#4D4D4D] focus-within:border-white transition-colors">
                    <input
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="First name"
                      autoComplete="given-name"
                      className="w-full bg-transparent border-none px-0 py-1 text-[14px] leading-[20px] text-white placeholder:text-white outline-none focus:ring-0"
                    />
                  </div>
                  <div className="py-3 border-b border-[#4D4D4D] focus-within:border-white transition-colors">
                    <input
                      type="text"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Last name"
                      autoComplete="family-name"
                      className="w-full bg-transparent border-none px-0 py-1 text-[14px] leading-[20px] text-white placeholder:text-white outline-none focus:ring-0"
                    />
                  </div>
                </>
              )}

              <div className="py-3 border-b border-[#4D4D4D] focus-within:border-white transition-colors">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  autoComplete="email"
                  className="w-full bg-transparent border-none px-0 py-1 text-[14px] leading-[20px] text-white placeholder:text-white outline-none focus:ring-0"
                />
              </div>

              <div className="relative py-3 border-b border-[#4D4D4D] focus-within:border-white transition-colors">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
                  className="w-full bg-transparent border-none px-0 py-1 pr-[40px] text-[14px] leading-[20px] text-white placeholder:text-white outline-none focus:ring-0"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-0 top-1/2 -translate-y-1/2 flex h-[44px] w-[44px] items-center justify-center text-white/75 hover:text-white cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff size={18} strokeWidth={1.4} />
                  ) : (
                    <Eye size={18} strokeWidth={1.4} />
                  )}
                </button>
              </div>

              {tab === 'login' ? (
                <div className="flex justify-end py-3">
                  <button
                    type="button"
                    onClick={() => alert('Password reset link sent to your email.')}
                    className="p-3 -mr-3 text-[12px] leading-[15.6px] text-white/54 hover:text-white transition-colors cursor-pointer"
                  >
                    Forgot your password?
                  </button>
                </div>
              ) : (
                <div className="py-3" />
              )}

              <button
                type="submit"
                className="w-full h-[40px] rounded-[2px] border border-white/30 bg-black/30 backdrop-blur-[24px] px-6 text-[12px] font-normal text-white hover:bg-white hover:text-black hover:border-white transition-colors duration-200 cursor-pointer"
              >
                {tab === 'login' ? 'Sign in' : 'Create account'}
              </button>

              <div className="pt-8 text-center">
                <Link
                  to="/prestige"
                  className="text-[14px] leading-[1.3] text-white/54 underline underline-offset-4 hover:text-white transition-colors"
                >
                  Explore Prestige
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
