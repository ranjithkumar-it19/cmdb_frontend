import { useState, useEffect, useRef, type ReactNode } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { clearAuth, getStoredUser } from '../../utils/auth';
import {
  LayoutDashboard, Server, Upload, Play, Package,
  Shield, LogOut, Search, Bell, User as UserIcon, HelpCircle,
  Menu, ChevronRight, ChevronDown, ExternalLink, Activity, Network
} from 'lucide-react';

interface AppLayoutProps {
  children: ReactNode;
}

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/assets', label: 'Asset Inventory', icon: Server },
  { to: '/discovery', label: 'Discovery & Jobs', icon: Play },
  { to: '/import', label: 'CSV Import', icon: Upload },
  { to: '/software', label: 'Software Catalog', icon: Package },
  { to: '/audit', label: 'Audit Trail & Activity Log', icon: Shield },
  { to: '/topology', label: 'Topology Map', icon: Network },
];

export default function AppLayout({ children }: AppLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const user = getStoredUser();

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

  const handleLogout = () => {
    setUserMenuOpen(false);
    clearAuth();
    navigate('/login');
  };

  const handleGlobalSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && globalSearch.trim()) {
      navigate(`/assets?search=${encodeURIComponent(globalSearch.trim())}`);
    }
  };

  const currentNav = navItems.find(item => location.pathname.startsWith(item.to));
  const activeLabel = currentNav ? currentNav.label : 'Overview';

  return (
    <div className="min-h-screen bg-[#ffffff] flex font-['Inter',sans-serif] text-[#223548]">
      {/* ─── FIXED LEFT SIDEBAR ─── */}
      <aside
        className={`fixed top-0 left-0 bottom-0 h-screen bg-[#f5f6f7] border-r border-[#e1e4e8] transition-all duration-200 flex flex-col justify-between shrink-0 select-none z-30 ${collapsed ? 'w-16' : 'w-56'
          }`}
      >
        {/* Top: Brand Logo & Name inside Sidebar */}
        <div
          className={`h-[60px] border-b border-[#e1e4e8] flex items-center px-3.5 cursor-pointer select-none shrink-0 ${collapsed ? 'justify-center px-2' : 'gap-2.5'
            }`}
          onClick={() => navigate('/dashboard')}
          title="Atlas Discovery CMDB"
        >
          <img src="/favicon.svg" alt="Atlas Discovery" className="w-8 h-8 rounded-[6px] shrink-0 object-contain shadow-xs" />
          {!collapsed && (
            <div className="flex items-center gap-2 overflow-hidden">
              <span className="font-semibold text-[15px] text-[#000000] tracking-tight truncate">
                Atlas Discovery
              </span>

            </div>
          )}
        </div>

        {/* Upper Nav Rows (Scrollable if height constrained) */}
        <div className="flex-1 overflow-y-auto p-3 space-y-6">
          <div>
            {!collapsed && (
              <div className="px-3 mb-2 text-[11px] font-semibold text-[#475e75] uppercase tracking-wider">
                CMDB Navigation
              </div>
            )}
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    title={collapsed ? item.label : undefined}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-2.5 py-2 text-[13px] transition-colors ${isActive
                        ? 'bg-[#ebf8ff] text-[#0057d2] font-semibold border-l-[3px] border-[#0057d2] rounded-l-none rounded-r-[6px]'
                        : 'text-[#545454] font-normal hover:text-[#000000] hover:bg-[#eaecee] rounded-[6px]'
                      } ${collapsed ? 'justify-center px-0' : ''}`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </NavLink>
                );
              })}
            </nav>
          </div>


        </div>

        {/* Lower Sidebar System Health Badge */}
        <div className="p-3 border-t border-[#e1e4e8] bg-[#eaecee]/40 shrink-0">
          {collapsed ? (
            <div className="flex justify-center" title="Engine Operational">
              <Activity className="h-4 w-4 text-[#107e3e]" />
            </div>
          ) : (
            <div className="flex items-center gap-2 text-[12px] text-[#475e75]">
              <span className="w-2 h-2 rounded-[2px] bg-[#107e3e] shrink-0" />
              <div className="truncate">
                <span className="font-medium text-[#000000]">Discovery Engine</span>
                <div className="text-[11px] text-[#545454]">Local Sandbox Ready</div>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* ─── MAIN CONTENT REGION ─── */}
      <div
        className={`flex-1 flex flex-col min-w-0 min-h-screen transition-[margin] duration-200 ${collapsed ? 'ml-16' : 'ml-56'
          }`}
      >
        {/* ─── TOP GLOBAL NAVBAR (60px, sticky) ─── */}
        <header className="sticky top-0 h-[60px] bg-[#f5f6f7] border-b border-[#e1e4e8] px-4 sm:px-6 flex items-center justify-between z-20 select-none shrink-0">
          {/* Left: Sidebar Toggle + Environment Indicator */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setCollapsed(!collapsed)}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="p-2 text-[#545454] hover:text-[#000000] hover:bg-[#eaecee] rounded-[4px] transition-colors cursor-pointer"
              aria-label="Toggle sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="hidden lg:flex items-center gap-1.5 text-[12px] text-[#475e75] pl-3 border-l border-[#d8dcde]">
              <span className="w-2 h-2 rounded-[2px] bg-[#107e3e]" />
              <span className="font-medium text-[#354a5f]">Production Fleet</span>
              <span className="text-[#8997a5]">/</span>
              <span className="text-[#475e75]">Cluster 01</span>
            </div>
          </div>



          {/* Right: User affordance & Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* User profile dropdown container */}
            <div className="relative" ref={userMenuRef}>
              <button
                id="user-profile-menu-button"
                type="button"
                onClick={() => setUserMenuOpen(prev => !prev)}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-[6px] hover:bg-[#eaecee] transition-colors cursor-pointer select-none text-left"
                aria-haspopup="true"
                aria-expanded={userMenuOpen}
              >
                <div className="w-7 h-7 rounded-[4px] bg-[#022879] text-white flex items-center justify-center text-xs font-semibold shrink-0">
                  <UserIcon className="h-3.5 w-3.5" />
                </div>
                <div className="hidden sm:block text-left">
                  <div className="text-[13px] font-medium text-[#000000] leading-tight">
                    {user?.full_name || 'System Administrator'}
                  </div>
                  <div className="text-[11px] text-[#545454] leading-tight">
                    {user?.email || 'admin@atlas.local'}
                  </div>
                </div>
                <ChevronDown className={`h-3.5 w-3.5 text-[#545454] transition-transform duration-150 ${userMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Dropdown Menu */}
              {userMenuOpen && (
                <div className="absolute right-0 mt-1.5 w-56 bg-[#ffffff] border border-[#d8dcde] rounded-[8px] shadow-lg py-1 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                  <div className="px-3.5 py-2 border-b border-[#e1e4e8]">
                    <p className="text-[11px] font-semibold text-[#8997a5] uppercase tracking-wider">Signed In As</p>
                    <p className="text-[13px] font-medium text-[#000000] truncate mt-0.5">
                      {user?.full_name || 'System Administrator'}
                    </p>
                    <p className="text-[11px] text-[#545454] truncate">
                      {user?.email || 'admin@atlas.local'}
                    </p>
                  </div>

                  <div className="py-1">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-[13px] text-[#ba0517] hover:bg-[#ffebee] transition-colors cursor-pointer text-left font-medium"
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

        {/* Breadcrumb Header Bar */}
        <div className="h-11 bg-[#ffffff] border-b border-[#e1e4e8] px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 text-[13px] text-[#545454]">
            <span className="hover:text-[#0057d2] cursor-pointer" onClick={() => navigate('/dashboard')}>
              Atlas CMDB
            </span>
            <ChevronRight className="h-3.5 w-3.5 text-[#8997a5]" />
            <span className="text-[#000000] font-medium">{activeLabel}</span>
          </div>

          <div className="hidden sm:flex items-center gap-3 text-[12px] text-[#475e75]">
            <span>Last Synced: Just now</span>
          </div>
        </div>

        {/* Content Pane */}
        <main className="flex-1 bg-[#ffffff]">
          {children}
        </main>

        {/* Footer Band (#eaecee) */}
        <footer className="bg-[#eaecee] border-t border-[#d8dcde] py-5 px-6 text-[13px] text-[#545454] mt-auto">
          <div className="max-w-7xl flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="font-semibold text-[#000000]">Atlas Discovery & CMDB</span>
              <span className="text-[#8997a5]">|</span>
              <span>Enterprise IT Asset Lifecycle Management</span>
              <span className="text-[#8997a5]">|</span>
              <span>v1.0.0</span>
            </div>
            <div className="flex items-center gap-4 text-[12px] text-[#475e75]">
              <span>Reconciliation: Rule-Engine v1</span>
              <span>Local Sandbox: Enabled</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
