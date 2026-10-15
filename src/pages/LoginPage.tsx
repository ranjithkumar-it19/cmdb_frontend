import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/client';
import { setAuth } from '../utils/auth';
import { Loader2, AlertCircle, ShieldCheck, CheckCircle2 } from 'lucide-react';

export default function LoginPage() {
  const [username, setUsername] = useState('admin@atlas.local');
  const [password, setPassword] = useState('AdminSecurePassword123!');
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
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f6f7] flex flex-col font-['Inter',sans-serif] text-[#223548]">
      {/* ─── Top Enterprise Chrome Bar (60px) ─── */}
      <header className="h-[60px] bg-[#f5f6f7] border-b border-[#e1e4e8] px-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img src="/favicon.svg" alt="Atlas Logo" className="w-8 h-8 rounded-[6px] shrink-0 object-contain" />
          <span className="font-semibold text-[17px] text-[#000000] tracking-tight">Atlas Discovery & CMDB</span>
        </div>
        <div className="text-[13px] text-[#545454]">
          Enterprise Authentication Gateway
        </div>
      </header>

      {/* ─── Main Content Zone ─── */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-[440px]">
          {/* SAP Auth Card: ex-auth-form-card */}
          <div className="bg-[#ffffff] border border-[#d8dcde] rounded-[8px] p-8 shadow-none">
            {/* Header lockup */}
            <div className="mb-6">
              <div className="flex items-center gap-2 text-[#0057d2] mb-2 font-medium text-[13px]">
                <ShieldCheck className="h-4 w-4" />
                <span>Single Sign-On / Local Security</span>
              </div>
              <h1 className="text-[24px] font-semibold text-[#000000] tracking-tight leading-tight">
                Sign in to Atlas
              </h1>
              <p className="mt-1 text-[14px] text-[#475e75]">
                Access unified IT asset inventory, discovery engines, and CMDB audit trail.
              </p>
            </div>

            {error && (
              <div className="mb-5 flex items-start gap-2.5 rounded-[8px] bg-[#fff0f2] border border-[#f5b8c0] p-3 text-[13px] text-[#ba0517]">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[13px] font-medium text-[#223548] mb-1.5">
                  Corporate Email or Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  className="w-full bg-[#ffffff] border border-[#c2c8cf] rounded-[8px] px-3.5 py-2.5 text-[14px] text-[#000000] placeholder-[#8997a5] focus:outline-none focus:border-[#0057d2] focus:ring-1 focus:ring-[#0057d2] transition-all"
                  placeholder="name@domain.local"
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-[13px] font-medium text-[#223548]">
                    Password
                  </label>
                  <span className="text-[12px] text-[#0057d2] hover:underline cursor-pointer">
                    Forgot password?
                  </span>
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full bg-[#ffffff] border border-[#c2c8cf] rounded-[8px] px-3.5 py-2.5 text-[14px] text-[#000000] placeholder-[#8997a5] focus:outline-none focus:border-[#0057d2] focus:ring-1 focus:ring-[#0057d2] transition-all"
                  placeholder="••••••••••••"
                  required
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-[44px] bg-[#0057d2] hover:bg-[#0040b0] text-[#ffffff] font-medium text-[15px] rounded-[8px] flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  {loading ? 'Authenticating...' : 'Sign In'}
                </button>
              </div>
            </form>

            {/* Default credentials advisory strip */}
            <div className="mt-6 pt-5 border-t border-[#e1e4e8]">
              <div className="bg-[#ebf8ff] border border-[#b9e2fe] rounded-[8px] p-3.5">
                <div className="flex items-center gap-2 text-[12px] font-semibold text-[#0040b0] mb-1">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Pre-configured Administrator Access</span>
                </div>
                <div className="text-[12px] text-[#223548] font-mono space-y-0.5">
                  <div>User: <span className="font-semibold text-[#000000]">admin@atlas.local</span></div>
                  <div>Pass: <span className="font-semibold text-[#000000]">AdminSecurePassword123!</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Footer Band (#eaecee) ─── */}
      <footer className="h-[48px] bg-[#eaecee] border-t border-[#d8dcde] px-8 flex items-center justify-between text-[12px] text-[#545454]">
        <div>Atlas Discovery & CMDB © 2026. All rights reserved.</div>
        <div className="flex items-center gap-4">
          <span className="hover:text-[#0057d2] cursor-pointer">Security Policy</span>
          <span className="hover:text-[#0057d2] cursor-pointer">Support</span>
        </div>
      </footer>
    </div>
  );
}
