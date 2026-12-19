import { useState } from 'react';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { AlertCircle, ArrowRight, CheckCircle2, Search, ShieldCheck } from 'lucide-react';
import { auth } from '../lib/firebase.ts';
import campusEditorialHeroImg from '../assets/images/campus_editorial_hero_1797587846614.jpg';

export function SignInGate() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      await signInWithPopup(auth, provider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in could not be completed.';
      if (msg.includes('popup-closed-by-user')) {
        setError('Sign-in popup was closed before completing authentication.');
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-linen flex flex-col">
      <header className="bg-plum border-b border-[#4A374E]">
        <div className="px-4 sm:px-6 h-16 flex items-center justify-between max-w-7xl w-full mx-auto">
          <div className="logo-wiggle inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-default">
            <svg viewBox="0 0 28 28" fill="none" className="logo-crest w-7 h-7 shrink-0" aria-hidden="true">
              <rect
                x="1.5"
                y="1.5"
                width="25"
                height="25"
                rx="6"
                fill="#E65B4F"
                stroke="#E7B33F"
                strokeWidth="1.5"
              />
              <path d="M9 7.5h10v13l-5-3.4-5 3.4v-13Z" fill="#F3E6D4" />
              <circle cx="14" cy="12" r="2" fill="#342536" />
            </svg>
            <span className="font-display text-xl font-bold tracking-tight text-white">
              FINDLY
            </span>
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="btn-cute inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-plum bg-mustard hover:bg-[#DDA72E] rounded-lg transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
          >
            <span>{loading ? 'Signing in...' : 'Campus Sign In'}</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center">
          <p className="animate-rise-in stagger-1 text-xs font-semibold tracking-wide text-sienna-dark mb-3">
            University Community Lost &amp; Found
          </p>
          <h1 className="animate-rise-in stagger-2 font-display text-4xl sm:text-5xl font-semibold tracking-tight text-espresso leading-[1.12] [text-wrap:balance] mb-5">
            Lost Something on Campus?
          </h1>
          <p className="animate-rise-in stagger-3 text-base text-espresso-light leading-relaxed max-w-xl mb-8">
            FINDLY connects students, libraries, and campus desks in one thoughtful exchange.
            Report misplaced notebooks, backpacks, keys, or electronics and review transparent
            rule-based match suggestions before verifying ownership.
          </p>

          <div className="animate-rise-in stagger-4 space-y-3 mb-8 text-sm text-espresso">
            <div className="flex items-start gap-3">
              <Search className="w-4 h-4 text-sienna mt-0.5 shrink-0" />
              <span>Browse active lost and found campus listings by building, category, and date.</span>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-sienna mt-0.5 shrink-0" />
              <span>Compare potential lost-and-found pairs side by side with clear explanations.</span>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-4 h-4 text-sienna mt-0.5 shrink-0" />
              <span>Protected campus contact details secured through Firebase Authentication.</span>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="animate-pop-in mb-5 flex items-start gap-2.5 p-3.5 rounded-lg bg-sienna-soft border border-sienna/30 text-clay text-sm"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="animate-rise-in stagger-5">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="btn-cute group inline-flex items-center gap-3 px-6 py-3 text-sm font-semibold text-white bg-coral rounded-lg hover:bg-coral-deep disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{loading ? 'Signing in...' : 'Sign in with Google'}</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
            <p className="text-xs text-espresso-muted mt-3 leading-relaxed max-w-md">
              Sign in with your Google account to submit lost or found reports, contact desk staff,
              and review potential matches.
            </p>
          </div>
        </div>

        <div className="lg:col-span-6 flex flex-col justify-center animate-rise-in stagger-3">
          <div className="relative pt-3">
            <div
              aria-hidden="true"
              className="hidden sm:block absolute top-0 left-1/2 -translate-x-1/2 w-24 h-6 bg-linen-deep/90 border border-stone/40 rounded-xs rotate-[-2deg] z-10 shadow-xs"
            />
            <div className="polaroid-frame min-h-[300px] bg-white p-3.5 pb-4 rounded-2xl border border-stone-light flex flex-col">
              <div className="flex-1 rounded-xl overflow-hidden bg-linen-soft">
                <img
                  src={campusEditorialHeroImg}
                  alt="Sunlit university library reading table with notebook, eyeglasses, and brass campus keys"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                />
              </div>
              <p className="pt-3 px-1 text-xs font-serif italic text-espresso-muted">
                Campus Reading Room · Student belongings recovered and returned through verified campus desks.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
