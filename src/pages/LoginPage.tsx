import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Loader2, Monitor, ShieldCheck, Workflow } from 'lucide-react';
import { authApi } from '../api/client';
import { setAuth } from '../utils/auth';

const platformFeatures = [
  {
    icon: Monitor,
    title: 'Complete IT Asset Intelligence',
    description: 'Instant visibility across all network endpoints, servers, and software.',
  },
  {
    icon: ShieldCheck,
    title: 'Risk Insights & Vulnerability Exposure',
    description: 'Direct correlation with CVE databases, risk scoring, and patch status.',
  },
  {
    icon: Workflow,
    title: 'Automated Lifecycle & Discovery',
    description: 'Track warranty, end-of-life, and multi-cloud topology in real time.',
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
    <main className="flex min-h-dvh items-center justify-center bg-[#f8f9fb] px-4 py-4 sm:px-6 font-sans">
      <div className="grid w-full max-w-[920px] overflow-hidden rounded-[16px] bg-white shadow-[0_12px_45px_rgba(15,23,42,0.08)] border border-[#e6e8eb] md:min-h-[500px] md:grid-cols-2">
        {/* Left Branding Hero */}
        <section className="flex flex-col bg-[#181929] px-8 py-8 text-white sm:px-10 sm:py-10 justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <div>
            <div className="mb-6 flex items-center gap-2">
              <div className="text-[22px] font-bold tracking-tight text-white flex items-center">
                <span>Atlas</span>
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-400 ml-0.5 mb-2.5 shrink-0 animate-pulse" />
              </div>
            </div>

            <h1 className="text-[26px] font-bold leading-tight tracking-tight text-white sm:text-[28px]">
              Know your IT. Secure your enterprise.
            </h1>
            <p className="mt-3 text-[13px] leading-relaxed text-slate-300">
              Actionable IT asset data, risk posture analysis, and vulnerability intelligence at scale.
            </p>

            <div className="mt-8 space-y-4">
              {platformFeatures.map((f) => {
                const Icon = f.icon;
                return (
                  <div key={f.title} className="flex items-start gap-3">
                    <div className="rounded-lg bg-white/10 p-2 text-indigo-300 shrink-0">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <h2 className="text-[13px] font-semibold text-white">{f.title}</h2>
                      <p className="text-[12px] text-slate-400 mt-0.5">{f.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800 text-[11px] text-slate-400">
            Atlas Enterprise Platform • Sandbox Ready
          </div>
        </section>

        {/* Right Form Card */}
        <section className="flex flex-col justify-center px-8 py-8 sm:px-10">
          <div className="mb-6">
            <h2 className="text-[22px] font-bold text-slate-900 tracking-tight">Sign In</h2>
            <p className="mt-1 text-[13px] text-slate-500">
              Enter your credentials to access the Atlas management console.
            </p>
          </div>

          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-lg bg-rose-50 border border-rose-200 p-3 text-[13px] text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[12px] font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Email / Username
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3 py-2 text-[13px] bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:border-[#181929] focus:bg-white transition-colors"
                placeholder="admin@atlas.local"
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-3 pr-10 py-2 text-[13px] bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:border-[#181929] focus:bg-white transition-colors"
                  placeholder="••••••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-2.5 px-4 bg-[#181929] hover:bg-[#282a44] text-white font-semibold text-[14px] rounded-md transition-colors shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{loading ? 'Authenticating...' : 'Sign In to Atlas'}</span>
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>Demo User: admin@atlas.local</span>
            <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">AdminSecurePassword123!</span>
          </div>
        </section>
      </div>
    </main>
  );
}
