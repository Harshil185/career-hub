import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  FileText,
  ShieldCheck,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';

export function LandingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [usernameError, setUsernameError] = useState('');
  const [checkingUsername, setCheckingUsername] = useState(false);

  async function handleClaim(e: FormEvent) {
    e.preventDefault();
    const clean = username.toLowerCase().replace(/[^a-z0-9-]/g, '');
    if (!clean) {
      navigate('/register');
      return;
    }

    if (clean.length < 3 || clean.length > 30) {
      setUsernameError('Username must be between 3 and 30 characters.');
      return;
    }

    setCheckingUsername(true);
    setUsernameError('');
    try {
      const { data } = await api.get<{ available: boolean }>('/auth/username-availability', {
        params: { username: clean },
      });
      if (!data.available) {
        setUsernameError('That username is already taken. Try another one.');
        return;
      }
      navigate(`/register?username=${encodeURIComponent(clean)}`);
    } catch {
      setUsernameError('Could not check username availability. Please try again.');
    } finally {
      setCheckingUsername(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <img src="/logo.png" alt="CareerHub logo" className="h-8 w-8 rounded-lg" />
            <span className="text-lg font-bold text-white">
              Career<span className="text-emerald-400">Hub</span>
            </span>
          </Link>

          <div className="flex items-center gap-3">
            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
              >
                Dashboard <ArrowRight size={15} />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-300 hover:text-white"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
              <Sparkles size={13} /> Free Resume Vault &amp; Profile Hub
            </span>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              One clean link for your{' '}
              <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                resumes &amp; dev profiles
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">
              Upload versioned PDF resumes, switch your active resume anytime without breaking old
              links, and attach your GitHub, LinkedIn, and portfolio in seconds.
            </p>

            {/* Claim Username Form */}
            <form onSubmit={handleClaim} className="mt-8 flex max-w-md flex-col gap-3 sm:flex-row">
              <div className="flex flex-1 items-center rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 focus-within:border-emerald-400">
                <span className="text-sm text-slate-500">careerhub/u/</span>
                <input
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    setUsernameError('');
                  }}
                  placeholder="yourname"
                  className="w-full bg-transparent text-sm font-medium text-white focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={checkingUsername}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-wait disabled:opacity-60"
              >
                {checkingUsername ? 'Checking...' : 'Claim Link'} <ArrowRight size={16} />
              </button>
            </form>
            {usernameError && (
              <p role="status" className="mt-2 text-sm text-red-400">
                {usernameError}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-5 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-400" /> Always up-to-date PDF URL
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-400" /> Track resume downloads
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-400" /> 100% Free
              </span>
            </div>
          </div>

          {/* Interactive Sample Profile Preview Card */}
          <div className="lg:col-span-5">
            <div className="relative rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-2xl">
              <div className="mb-4 flex items-center justify-between text-xs text-slate-500">
                <span>Live Preview</span>
                <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-emerald-400">
                  /u/harshil
                </span>
              </div>

              <div className="text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 text-xl font-bold text-slate-950">
                  H
                </div>
                <h3 className="mt-3 text-lg font-bold text-white">Harshil Dholakiya</h3>
                <p className="text-xs font-medium text-emerald-400">
                  Node.js &amp; NestJS Backend Developer
                </p>

                <div className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-slate-950">
                  <FileText size={15} /> View / Download Resume (PDF)
                </div>

                <div className="mt-3 space-y-2 text-left">
                  {['GitHub — github.com/Harshil185', 'LinkedIn — linkedin.com/in/harshildholakiya', 'Portfolio — harshil-dholakiya.vercel.app'].map(
                    (item) => (
                      <div
                        key={item}
                        className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-xs text-slate-300"
                      >
                        <span>{item}</span>
                        <ExternalLink size={13} className="text-slate-500" />
                      </div>
                    ),
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Feature Highlights */}
        <section className="mt-24 grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              icon: Upload,
              title: 'Versioned Resume Vault',
              desc: 'Keep Backend, Full-Stack, or Freelance PDFs stored safely and swap your active resume in one click.',
            },
            {
              icon: ExternalLink,
              title: 'Optional Social Hub',
              desc: 'Attach LinkedIn, GitHub, LeetCode, or portfolio links so recruiters find everything in one place.',
            },
            {
              icon: ShieldCheck,
              title: 'Built-In Admin Controls',
              desc: 'Role-based moderation, live download tracking, and secure cloud PDF storage out of the box.',
            },
          ].map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 transition hover:border-emerald-500/40"
            >
              <f.icon size={22} className="text-emerald-400" />
              <h3 className="mt-4 text-base font-bold text-white">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{f.desc}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}