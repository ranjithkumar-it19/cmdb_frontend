import { useState, useEffect, useRef, type ReactNode } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { clearAuth, getStoredUser } from '../../utils/auth';
import {
  LayoutDashboard,
  Monitor,
  Package,
  Users as UsersIcon,
  Shield,
  Compass,
  Network,
  Workflow,
  Settings,
  ChevronDown,
  LogOut,
  Menu,
  ShieldAlert,
  CheckCircle2,
  X,
  Globe,
  Sliders,
  FileText,
  Database,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

interface AppLayoutProps {
  children: ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const isRiskInsightsActive = location.pathname.startsWith('/risk-insights');
  const [riskInsightsExpanded, setRiskInsightsExpanded] = useState(isRiskInsightsActive);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const activeSite = localStorage.getItem('atlas_active_site') || 'Global HQ (US-East)';
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  
  // Settings preferences state
  const [autoRefresh, setAutoRefresh] = useState(() => localStorage.getItem('atlas_auto_refresh') || '30');
  const [tableDensity, setTableDensity] = useState(() => localStorage.getItem('atlas_table_density') || 'comfortable');
  const [alertBanners, setAlertBanners] = useState(() => localStorage.getItem('atlas_alert_banners') !== 'false');

  const userMenuRef = useRef<HTMLDivElement>(null);
  const user = getStoredUser();

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  useEffect(() => {
    if (isRiskInsightsActive) {
      setRiskInsightsExpanded(true);
    }
  }, [isRiskInsightsActive]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    if (userMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [userMenuOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setUserMenuOpen(false);
        setSettingsModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleLogout = () => {
    setUserMenuOpen(false);
    clearAuth();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#f8f9fb] flex font-sans text-slate-800 antialiased selection:bg-[#181929] selection:text-white">
      {/* ─── FIXED LEFT SIDEBAR ─── */}
      <aside
        className={`fixed top-0 left-0 bottom-0 h-screen bg-white border-r border-[#e6e8eb] transition-all duration-200 flex flex-col justify-between shrink-0 select-none z-40 ${
          collapsed ? 'w-[70px]' : 'w-[230px]'
        }`}
      >
        {/* Top Header: Atlas Brand Logo */}
        <div
          className={`h-[60px] border-b border-[#e6e8eb] flex items-center shrink-0 ${
            collapsed ? 'justify-center px-2' : 'px-4'
          }`}
        >
          {!collapsed ? (
            <div
              className="flex items-center gap-2 cursor-pointer select-none"
              onClick={() => navigate('/dashboard')}
              title="Atlas"
            >
              {/* Atlas Typography with signature dark navy accent */}
              <div className="flex items-center text-[20px] font-semibold tracking-tight text-slate-900">
                <span>Atlas</span>
                <span className="w-2 h-2 rounded-full bg-[#181929] ml-0.5 mb-2 shrink-0 animate-pulse" />
              </div>
            </div>
          ) : (
            <div
              className="flex shrink-0 justify-center cursor-pointer select-none"
              onClick={() => navigate('/dashboard')}
              title="Atlas"
            >
              <div className="w-8 h-8 rounded-lg bg-[#181929]/10 border border-[#181929]/20 flex items-center justify-center font-bold text-[#181929] text-[18px]">
                A<span className="text-[#181929] text-[20px] leading-none">.</span>
              </div>
            </div>
          )}

        </div>

        {/* Scrollable Nav Items */}
        <div className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
          {/* 1. Dashboards */}
          <NavLink
            to="/dashboard"
            title={collapsed ? 'Dashboards' : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 text-[13px] rounded-md transition-colors ${
                isActive
                  ? 'bg-slate-50 text-slate-900 font-semibold border-l-[3px] border-[#181929] rounded-l-none'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
              } ${collapsed ? 'justify-center px-0' : ''}`
            }
          >
            <LayoutDashboard className="h-4 w-4 shrink-0 text-slate-500" />
            {!collapsed && <span className="truncate">Dashboards</span>}
          </NavLink>

          {/* 2. Assets */}
          <NavLink
            to="/assets"
            title={collapsed ? 'Assets' : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 text-[13px] rounded-md transition-colors ${
                isActive
                  ? 'bg-slate-50 text-slate-900 font-semibold border-l-[3px] border-[#181929] rounded-l-none'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
              } ${collapsed ? 'justify-center px-0' : ''}`
            }
          >
            <Monitor className="h-4 w-4 shrink-0 text-slate-500" />
            {!collapsed && <span className="truncate">Assets</span>}
          </NavLink>

          {/* 3. Software */}
          <NavLink
            to="/software"
            title={collapsed ? 'Software' : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 text-[13px] rounded-md transition-colors ${
                isActive
                  ? 'bg-slate-50 text-slate-900 font-semibold border-l-[3px] border-[#181929] rounded-l-none'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
              } ${collapsed ? 'justify-center px-0' : ''}`
            }
          >
            <Package className="h-4 w-4 shrink-0 text-slate-500" />
            {!collapsed && <span className="truncate">Software</span>}
          </NavLink>

          {/* 4. Users */}
          <NavLink
            to="/users"
            title={collapsed ? 'Users' : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 text-[13px] rounded-md transition-colors ${
                isActive
                  ? 'bg-slate-50 text-slate-900 font-semibold border-l-[3px] border-[#181929] rounded-l-none'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
              } ${collapsed ? 'justify-center px-0' : ''}`
            }
          >
            <UsersIcon className="h-4 w-4 shrink-0 text-slate-500" />
            {!collapsed && <span className="truncate">Users</span>}
          </NavLink>

          {/* 5. Risk Insights (Expandable Section) */}
          <div>
            <div
              onClick={() => {
                if (collapsed) {
                  navigate('/risk-insights/vulnerable-assets');
                } else {
                  setRiskInsightsExpanded(!riskInsightsExpanded);
                }
              }}
              title={collapsed ? 'Risk Insights' : undefined}
              className={`flex items-center justify-between px-3 py-2 text-[13px] rounded-md transition-colors cursor-pointer ${
                isRiskInsightsActive && collapsed
                  ? 'bg-slate-50 text-slate-900 font-semibold border-l-[3px] border-[#181929] rounded-l-none'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
              } ${collapsed ? 'justify-center px-0' : ''}`}
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <Shield className="h-4 w-4 shrink-0 text-slate-500" />
                {!collapsed && <span className="truncate">Risk Insights</span>}
              </div>
              {!collapsed && (
                <ChevronDown
                  className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-150 ${
                    riskInsightsExpanded ? '' : '-rotate-90'
                  }`}
                />
              )}
            </div>

            {/* Subnav items under Risk Insights */}
            {!collapsed && riskInsightsExpanded && (
              <div className="pl-6 pr-1 py-1 space-y-0.5">
                {[
                  { to: '/risk-insights/vulnerable-assets', label: 'Vulnerable assets' },
                  { to: '/risk-insights/ignored-assets', label: 'Ignored assets' },
                  { to: '/risk-insights/active-vulnerabilities', label: 'Active vulnerabilities' },
                  { to: '/risk-insights/ignored-vulnerabilities', label: 'Ignored vulnerabilities' },
                  { to: '/risk-insights/hardware-lifecycle', label: 'Hardware lifecycle' },
                  { to: '/risk-insights/os-lifecycle', label: 'OS lifecycle' },
                  { to: '/risk-insights/insights', label: 'Insights' },
                ].map((sub) => (
                  <NavLink
                    key={sub.to}
                    to={sub.to}
                    className={({ isActive }) =>
                      `block px-3 py-1.5 text-[12px] rounded-md transition-colors ${
                        isActive
                          ? 'bg-slate-100 text-slate-900 font-semibold border-l-[3px] border-[#181929] rounded-l-none'
                          : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50 font-medium'
                      }`
                    }
                  >
                    {sub.label}
                  </NavLink>
                ))}
              </div>
            )}
          </div>

          {/* Divider */}
          <div className="my-2 border-t border-slate-100 mx-2" />

          {/* 6. Discovery (Scanning & Targets) */}
          <NavLink
            to="/discovery"
            title={collapsed ? 'Discovery' : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 text-[13px] rounded-md transition-colors ${
                isActive
                  ? 'bg-slate-50 text-slate-900 font-semibold border-l-[3px] border-[#181929] rounded-l-none'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
              } ${collapsed ? 'justify-center px-0' : ''}`
            }
          >
            <Compass className="h-4 w-4 shrink-0 text-slate-500" />
            {!collapsed && <span className="truncate">Discovery</span>}
          </NavLink>

          {/* 7. Diagrams (Topology) */}
          <NavLink
            to="/topology"
            title={collapsed ? 'Diagrams' : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 text-[13px] rounded-md transition-colors ${
                isActive
                  ? 'bg-slate-50 text-slate-900 font-semibold border-l-[3px] border-[#181929] rounded-l-none'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
              } ${collapsed ? 'justify-center px-0' : ''}`
            }
          >
            <Network className="h-4 w-4 shrink-0 text-slate-500" />
            {!collapsed && <span className="truncate">Diagrams</span>}
          </NavLink>

          {/* 8. Flow Builder (Automations) */}
          <NavLink
            to="/flow-builder"
            title={collapsed ? 'Flow Builder' : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 text-[13px] rounded-md transition-colors ${
                isActive
                  ? 'bg-slate-50 text-slate-900 font-semibold border-l-[3px] border-[#181929] rounded-l-none'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
              } ${collapsed ? 'justify-center px-0' : ''}`
            }
          >
            <Workflow className="h-4 w-4 shrink-0 text-slate-500" />
            {!collapsed && <span className="truncate">Flow Builder</span>}
          </NavLink>
        </div>

        {/* Bottom Status / Scanner Affordance */}
        <div className="p-3 border-t border-[#e6e8eb] bg-slate-50/70 text-[11px] text-slate-500">
          {!collapsed ? (
            <div className="flex items-center justify-between">
              <span className="font-medium text-slate-700">Scanner Engine</span>
              <span className="flex items-center gap-1.5 text-emerald-600 font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Operational
              </span>
            </div>
          ) : (
            <div className="flex justify-center" title="Scanner Operational">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>
          )}
        </div>
      </aside>

      {/* ─── MAIN CONTENT CONTAINER ─── */}
      <div
        className={`flex-1 flex flex-col min-w-0 min-h-screen transition-[margin] duration-200 ${
          collapsed ? 'ml-[70px]' : 'ml-[230px]'
        }`}
      >
        {/* ─── TOP GLOBAL NAVBAR ─── */}
        <header className="sticky top-0 h-[60px] bg-white border-b border-[#e6e8eb] px-6 flex items-center justify-between z-30 select-none shrink-0 shadow-2xs">
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <Menu className="h-4 w-4" />
          </button>

          {/* Settings, Avatar */}
          <div className="ml-auto flex items-center gap-3.5">
            {/* Settings Modal Trigger */}
            <button
              type="button"
              onClick={() => {
                setSettingsModalOpen(true);
                setUserMenuOpen(false);
              }}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                settingsModalOpen
                  ? 'text-slate-900 bg-slate-100 ring-1 ring-slate-300'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
              }`}
              title="System Settings & Preferences"
              aria-label="Settings"
            >
              <Settings className="h-4 w-4" />
            </button>

            {/* User Profile Menu */}
            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => {
                  setUserMenuOpen(!userMenuOpen);
                }}
                className="flex items-center gap-2 p-1 rounded-full hover:ring-2 hover:ring-[#181929]/30 transition-all cursor-pointer"
                aria-label="User Profile"
              >
                {/* Profile Avatar with Atlas brand colors */}
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#181929] via-[#242742] to-[#3a3e63] p-0.5 shadow-xs">
                  <div className="w-full h-full rounded-full bg-white flex items-center justify-center font-bold text-[#181929] text-xs overflow-hidden">
                    {user?.full_name ? user.full_name[0] : 'A'}
                  </div>
                </div>
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-[#e6e8eb] rounded-lg shadow-xl py-1 z-50 animate-in fade-in slide-in-from-top-1">
                  <div className="px-3.5 py-2.5 border-b border-slate-100">
                    <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                      Signed In As
                    </p>
                    <p className="text-[13px] font-semibold text-slate-900 truncate mt-0.5">
                      {user?.full_name || 'System Administrator'}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {user?.email || 'admin@atlas.local'}
                    </p>
                  </div>

                  <div className="py-1">
                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate('/dashboard');
                      }}
                      className="w-full flex items-center gap-2 px-3.5 py-2 text-[13px] text-slate-700 hover:bg-slate-50 transition-colors text-left"
                    >
                      <LayoutDashboard className="h-4 w-4 text-slate-400" />
                      <span>Executive Dashboard</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate('/risk-insights/vulnerable-assets');
                      }}
                      className="w-full flex items-center gap-2 px-3.5 py-2 text-[13px] text-slate-700 hover:bg-slate-50 transition-colors text-left"
                    >
                      <ShieldAlert className="h-4 w-4 text-[#181929]" />
                      <span>Vulnerable Assets</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        setSettingsModalOpen(true);
                      }}
                      className="w-full flex items-center gap-2 px-3.5 py-2 text-[13px] text-slate-700 hover:bg-slate-50 transition-colors text-left"
                    >
                      <Settings className="h-4 w-4 text-slate-400" />
                      <span>System Settings</span>
                    </button>

                    <div className="border-t border-slate-100 my-1" />

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3.5 py-2 text-[13px] text-rose-600 hover:bg-rose-50 transition-colors text-left font-medium"
                    >
                      <LogOut className="h-4 w-4 shrink-0" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Global Toast Notification */}
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 bg-[#181929] text-white text-[13px] px-4 py-2.5 rounded-lg shadow-xl flex items-center gap-2 border border-slate-700 animate-in fade-in slide-in-from-bottom-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* ─── SYSTEM SETTINGS & PREFERENCES MODAL ─── */}
        {settingsModalOpen && (
          <div
            className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
            onClick={() => setSettingsModalOpen(false)}
          >
            <div
              className="bg-white rounded-xl shadow-2xl border border-[#e6e8eb] w-full max-w-xl overflow-hidden animate-in zoom-in-95 duration-150"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="px-6 py-4 bg-slate-50 border-b border-[#e6e8eb] flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#181929] text-white flex items-center justify-center shadow-xs">
                    <Settings className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-[16px] font-bold text-slate-900 leading-tight">
                      Atlas System Settings &amp; Preferences
                    </h2>
                    <p className="text-[12px] text-slate-500">
                      Configure CMDB environment, refresh schedules, and administrative tools
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSettingsModalOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-6 text-[13px] max-h-[75vh] overflow-y-auto">
                {/* 1. Quick Administrative Hub */}
                <div className="space-y-2.5">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Sliders className="h-3.5 w-3.5 text-[#181929]" />
                    Quick Administrative Consoles
                  </h3>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setSettingsModalOpen(false);
                        navigate('/audit');
                      }}
                      className="flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:border-[#181929]/40 hover:bg-slate-50 transition-all text-left cursor-pointer group"
                    >
                      <div className="flex items-center gap-2.5">
                        <FileText className="h-4 w-4 text-[#181929]" />
                        <div>
                          <div className="font-semibold text-slate-800 group-hover:text-[#181929]">Audit Trail</div>
                          <div className="text-[11px] text-slate-400">Security event logs</div>
                        </div>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-[#181929]" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSettingsModalOpen(false);
                        navigate('/discovery');
                      }}
                      className="flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:border-[#181929]/40 hover:bg-slate-50 transition-all text-left cursor-pointer group"
                    >
                      <div className="flex items-center gap-2.5">
                        <Compass className="h-4 w-4 text-[#181929]" />
                        <div>
                          <div className="font-semibold text-slate-800 group-hover:text-[#181929]">Discovery Engine</div>
                          <div className="text-[11px] text-slate-400">IP targets &amp; credentials</div>
                        </div>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-[#181929]" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSettingsModalOpen(false);
                        navigate('/flow-builder');
                      }}
                      className="flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:border-[#181929]/40 hover:bg-slate-50 transition-all text-left cursor-pointer group"
                    >
                      <div className="flex items-center gap-2.5">
                        <Workflow className="h-4 w-4 text-[#181929]" />
                        <div>
                          <div className="font-semibold text-slate-800 group-hover:text-[#181929]">Flow Automations</div>
                          <div className="text-[11px] text-slate-400">Event-driven pipelines</div>
                        </div>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-[#181929]" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSettingsModalOpen(false);
                        navigate('/import');
                      }}
                      className="flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:border-[#181929]/40 hover:bg-slate-50 transition-all text-left cursor-pointer group"
                    >
                      <div className="flex items-center gap-2.5">
                        <Database className="h-4 w-4 text-[#181929]" />
                        <div>
                          <div className="font-semibold text-slate-800 group-hover:text-[#181929]">CSV Data Ingest</div>
                          <div className="text-[11px] text-slate-400">Import bulk assets</div>
                        </div>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-[#181929]" />
                    </button>
                  </div>
                </div>

                {/* 2. User & Telemetry Preferences */}
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Display &amp; Telemetry Sync
                  </h3>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-slate-800">Telemetry Auto-Refresh</div>
                        <div className="text-[11px] text-slate-500">Frequency of polling live risk insights &amp; asset metrics</div>
                      </div>
                      <select
                        value={autoRefresh}
                        onChange={(e) => setAutoRefresh(e.target.value)}
                        className="text-[12px] bg-slate-50 border border-slate-200 rounded-md px-3 py-1.5 font-medium text-slate-700 focus:outline-none focus:border-[#181929]"
                      >
                        <option value="15">Every 15 seconds</option>
                        <option value="30">Every 30 seconds (Default)</option>
                        <option value="60">Every 1 minute</option>
                        <option value="0">Manual Refresh Only</option>
                      </select>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-slate-800">Table Row Density</div>
                        <div className="text-[11px] text-slate-500">Configure vertical padding in asset and user tables</div>
                      </div>
                      <select
                        value={tableDensity}
                        onChange={(e) => setTableDensity(e.target.value)}
                        className="text-[12px] bg-slate-50 border border-slate-200 rounded-md px-3 py-1.5 font-medium text-slate-700 focus:outline-none focus:border-[#181929]"
                      >
                        <option value="comfortable">Comfortable (Default)</option>
                        <option value="compact">Compact (High density)</option>
                      </select>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <div>
                        <div className="font-semibold text-slate-800">Critical Threat Banners</div>
                        <div className="text-[11px] text-slate-500">Highlight zero-day CVE alerts at top of dashboard</div>
                      </div>
                      <input
                        type="checkbox"
                        checked={alertBanners}
                        onChange={(e) => setAlertBanners(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 text-[#181929] focus:ring-[#181929] cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. System & Engine Health Telemetry */}
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">Atlas Engine Core:</span>
                    <span className="font-mono font-semibold text-slate-800">v24.2.0-RELEASE (Cluster-01)</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">API Endpoint:</span>
                    <span className="font-mono text-emerald-700 font-semibold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Connected (http://localhost:8000)
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">Active Tenant Scope:</span>
                    <span className="font-semibold text-[#181929]">{activeSite}</span>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="px-6 py-3.5 bg-slate-50 border-t border-[#e6e8eb] flex items-center justify-between">
                <span className="text-[11px] text-slate-400">Settings saved locally in session</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSettingsModalOpen(false)}
                    className="px-3 py-1.5 text-[12px] font-semibold text-slate-600 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      localStorage.setItem('atlas_auto_refresh', autoRefresh);
                      localStorage.setItem('atlas_table_density', tableDensity);
                      localStorage.setItem('atlas_alert_banners', String(alertBanners));
                      setSettingsModalOpen(false);
                      showToast('Settings & preferences saved successfully');
                    }}
                    className="px-4 py-1.5 text-[12px] font-semibold text-white bg-[#181929] hover:bg-[#26273f] rounded-md transition-colors cursor-pointer shadow-xs"
                  >
                    Save Preferences
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ─── PAGE CONTENT ─── */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
