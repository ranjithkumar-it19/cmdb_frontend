import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, AlertCircle, Boxes, Eye, EyeOff, Loader2, Network, ShieldCheck } from 'lucide-react';
import { authApi } from '../api/client';
import { setAuth } from '../utils/auth';

const platformFeatures = [
  {
    icon: Boxes,
    title: 'Unified asset inventory',
    description: 'Keep hardware and software records in one trusted place.',
  },
  {
    icon: Network,
    title: 'Connected infrastructure',
    description: 'Understand relationships across your IT environment.',
  },
  {
    icon: Activity,
    title: 'Discovery & change history',
    description: 'Track what changes and when across your configuration items.',
  },
];

export default function LoginPage() {
  const [username, setUsername] = useState('admin@atlas.local');
  const [password, setPassword] = useState('AdminSecurePassword123!');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await authApi.login(username, password);
      setAuth(result.access_token, result.user);
      navigate('/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#eef2f7] px-4 py-4 sm:px-6">
      <div className="grid w-full max-w-[900px] overflow-hidden rounded-[20px] bg-white shadow-[0_22px_55px_rgba(20,28,48,0.16)] md:min-h-[480px] md:grid-cols-2">
        <section className="flex flex-col bg-[#150e4b] px-7 py-7 text-white sm:px-9 sm:py-8">
          <div className="mb-6 flex items-center gap-3">
            <img src="/favicon.svg" alt="" className="h-8 w-8 rounded-lg object-contain" />
            <span className="text-sm font-semibold tracking-wide text-white/90">ATLAS DISCOVERY &amp; CMDB</span>
          </div>

          <h1 className="max-w-[340px] text-[28px] font-extrabold leading-[1.12] tracking-[-0.04em] text-white sm:text-[30px]">
            Your IT environment, clearly connected.
          </h1>
          <p className="mt-3 max-w-[360px] text-[13px] leading-5 text-indigo-100">
            A unified view of your assets, infrastructure relationships, and change history.
          </p>

          <ul className="mt-5 space-y-2.5">
            {platformFeatures.map(({ icon: Icon, title, description }) => (
              <li
                key={title}
                className="flex items-center gap-3 rounded-xl border border-white/20 bg-white/[0.09] px-3 py-2.5"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/15 text-white">
                  <Icon aria-hidden="true" className="h-4 w-4" />
                </span>
                <span>
                  <span className="block text-[13px] font-semibold text-white">{title}</span>
                  <span className="mt-0.5 block text-[10px] leading-[15px] text-indigo-100">{description}</span>
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-auto hidden items-center gap-2 pt-6 text-[10px] text-indigo-200 md:flex">
            <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5" />
            <span>Secure access to your configuration data</span>
          </div>
        </section>

        <section className="flex items-center justify-center px-7 py-8 sm:px-10">
          <div className="w-full max-w-[324px]">
            <div className="mb-6 text-center">
              <h2 className="text-[23px] font-bold tracking-[-0.03em] text-[#111827]">CMDB Portal Login</h2>
              <p className="mt-2 text-sm text-[#64748b]">Sign in to manage your IT environment</p>
            </div>

            {error && (
              <div role="alert" className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-[13px] text-red-700">
                <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label htmlFor="username" className="mb-1.5 block text-[13px] font-medium text-[#263247]">
                  Email address or username
                </label>
                <input
                  id="username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[#d9e1ec] bg-white px-3.5 text-sm text-[#172033] outline-none transition placeholder:text-[#9aa7ba] focus:border-[#302477] focus:ring-2 focus:ring-[#302477]/15"
                  placeholder="name@company.com"
                  required
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="password" className="block text-[13px] font-medium text-[#263247]">
                    Password
                  </label>
                  <span className="text-[11px] font-medium text-[#241968]">Secure sign-in</span>
                </div>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#d9e1ec] bg-white px-3.5 pr-11 text-sm text-[#172033] outline-none transition placeholder:text-[#9aa7ba] focus:border-[#302477] focus:ring-2 focus:ring-[#302477]/15"
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(visible => !visible)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-[#8b9ab0] transition hover:text-[#302477] focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#302477]"
                  >
                    {showPassword
                      ? <EyeOff aria-hidden="true" className="h-4 w-4" />
                      : <Eye aria-hidden="true" className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#150e4b] text-sm font-semibold text-white shadow-[0_6px_12px_rgba(21,14,75,0.2)] transition hover:bg-[#241968] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#302477] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
                {loading ? 'Signing in…' : 'Sign In'}
              </button>
            </form>

            <div className="mt-5 flex items-center justify-center gap-2 border-t border-[#edf0f5] pt-4 text-[10px] text-[#738096]">
              <ShieldCheck aria-hidden="true" className="h-4 w-4 text-[#302477]" />
              <span>Protected access to your CMDB workspace</span>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
