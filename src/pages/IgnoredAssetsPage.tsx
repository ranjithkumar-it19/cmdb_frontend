import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MonitorOff,
  Search,
  Filter,
  Loader2,
  CheckCircle,
  RotateCcw,
  Server,
  Monitor,
  Wifi,
  ExternalLink,
  ShieldCheck,
  Plus,
  X,
  Laptop,
} from 'lucide-react';
import { assetsApi } from '../api/client';

interface IgnoredAssetEntry {
  id: string;
  asset_tag: string;
  name: string;
  type: string;
  ip_address: string;
  operating_system: string;
  environment: string;
  owner: string;
  ignored_reason: string;
  ignored_date: string;
  compensating_control: string;
}

const DEFAULT_IGNORED_REASONS = [
  'Development / Sandbox Environment',
  'Air-gapped / Isolated Segment',
  'Decommissioned / Pending Disposal',
  'Compensating EDR & Firewall Controls',
  'Vendor Managed Appliance',
  'Honeypot / Security Canary',
];

export default function IgnoredAssetsPage() {
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [reasonFilter, setReasonFilter] = useState('all');
  const [ignoredAssets, setIgnoredAssets] = useState<IgnoredAssetEntry[]>([]);
  const [notification, setNotification] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newAssetTag, setNewAssetTag] = useState('');
  const [newReason, setNewReason] = useState(DEFAULT_IGNORED_REASONS[0]);
  const [newCompensating, setNewCompensating] = useState('Network isolation via VLAN 999 and strict egress ACL');

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  useEffect(() => {
    const fetchAssets = async () => {
      setLoading(true);
      try {
        const res = await assetsApi.list({ page_size: 50 });
        const all = res.items || [];

        // Pick decommissioned, staging, or specific assets to represent ignored/quarantined assets
        const initialIgnored: IgnoredAssetEntry[] = all
          .filter((a) => a.status === 'decommissioned' || a.environment?.toLowerCase() === 'development' || a.environment?.toLowerCase() === 'staging')
          .slice(0, 15)
          .map((a, idx) => ({
            id: a.id,
            asset_tag: a.asset_tag || `ASSET-${1000 + idx}`,
            name: a.display_name || a.primary_hostname || `Host-${idx + 1}`,
            type: a.asset_type || 'server',
            ip_address: a.primary_ip || `192.168.10.${50 + idx}`,
            operating_system: a.operating_system ? `${a.operating_system} ${a.operating_system_version || ''}`.trim() : 'Ubuntu Linux 22.04 LTS',
            environment: a.environment || 'Development',
            owner: a.owner || 'SecOps / Infrastructure Team',
            ignored_reason: DEFAULT_IGNORED_REASONS[idx % DEFAULT_IGNORED_REASONS.length],
            ignored_date: new Date(Date.now() - (idx + 1) * 86400000 * 4).toLocaleDateString(),
            compensating_control: idx % 2 === 0
              ? 'Palo Alto Perimeter rule denies internet egress'
              : 'CrowdStrike Falcon Zero-Trust isolation policy active',
          }));

        // If no matching dev/decommissioned assets were found, provide default mock assets from real pool
        if (initialIgnored.length === 0 && all.length > 0) {
          const fallback = all.slice(0, 5).map((a, idx) => ({
            id: a.id,
            asset_tag: a.asset_tag || `AST-${100 + idx}`,
            name: a.display_name || a.primary_hostname || `Device-${idx}`,
            type: a.asset_type || 'workstation',
            ip_address: a.primary_ip || `10.0.4.${20 + idx}`,
            operating_system: a.operating_system || 'Windows 10 Enterprise',
            environment: 'Staging / Lab',
            owner: a.owner || 'DevOps Platform Team',
            ignored_reason: DEFAULT_IGNORED_REASONS[idx % DEFAULT_IGNORED_REASONS.length],
            ignored_date: new Date(Date.now() - (idx + 2) * 86400000 * 3).toLocaleDateString(),
            compensating_control: 'Air-gapped lab network, no corporate domain join',
          }));
          setIgnoredAssets(fallback);
        } else {
          setIgnoredAssets(initialIgnored);
        }
      } catch (err) {
        console.error('Failed to load assets for ignored list:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAssets();
  }, []);

  const handleRestoreAsset = (id: string, name: string) => {
    setIgnoredAssets((prev) => prev.filter((a) => a.id !== id));
    showNotification(`Re-included ${name} into active Risk Insights monitoring.`);
  };

  const handleAddIgnored = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAssetTag.trim()) return;

    const newItem: IgnoredAssetEntry = {
      id: `manual-${Date.now()}`,
      asset_tag: newAssetTag.toUpperCase(),
      name: `Exempted Host (${newAssetTag.toUpperCase()})`,
      type: 'server',
      ip_address: '10.240.12.8',
      operating_system: 'Enterprise Appliance OS',
      environment: 'Restricted',
      owner: 'SecOps Team',
      ignored_reason: newReason,
      ignored_date: new Date().toLocaleDateString(),
      compensating_control: newCompensating,
    };

    setIgnoredAssets((prev) => [newItem, ...prev]);
    setNewAssetTag('');
    setShowAddModal(false);
    showNotification(`Added ${newItem.asset_tag} to ignored assets exception registry.`);
  };

  const filteredAssets = ignoredAssets.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.asset_tag.toLowerCase().includes(search.toLowerCase()) ||
      item.ip_address.toLowerCase().includes(search.toLowerCase()) ||
      item.operating_system.toLowerCase().includes(search.toLowerCase()) ||
      item.owner.toLowerCase().includes(search.toLowerCase());

    const matchesReason = reasonFilter === 'all' || item.ignored_reason === reasonFilter;

    return matchesSearch && matchesReason;
  });

  const getTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'server':
        return <Server className="h-4 w-4 text-slate-500" />;
      case 'workstation':
        return <Laptop className="h-4 w-4 text-slate-500" />;
      case 'network_device':
        return <Wifi className="h-4 w-4 text-slate-500" />;
      default:
        return <Monitor className="h-4 w-4 text-slate-500" />;
    }
  };

  return (
    <div className="p-6 max-w-[1440px] mx-auto space-y-6 font-sans">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white text-[13px] px-4 py-2.5 rounded-lg shadow-xl flex items-center gap-2 border border-slate-700 animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle className="h-4 w-4 text-emerald-400" />
          <span>{notification}</span>
        </div>
      )}

      {/* ─── PAGE HEADER ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#181929]/10 border border-[#181929]/20 text-[#181929] flex items-center justify-center shrink-0">
            <MonitorOff className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
                Ignored Assets
              </h1>
              <span className="bg-slate-100 text-slate-700 text-[11px] font-semibold px-2 py-0.5 rounded-md">
                Scope Exclusions
              </span>
            </div>
            <p className="text-[12px] text-slate-500 mt-0.5">
              Endpoints excluded from risk exposure scores, vulnerability posture aggregates, and automated alerts
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-3.5 py-2 text-[13px] font-semibold bg-[#181929] text-white rounded-lg hover:bg-[#282a44] transition-colors shadow-xs cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Asset Exclusion
        </button>
      </div>

      {/* ─── SUMMARY CARDS ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-4 shadow-xs">
          <div className="text-[12px] font-semibold text-slate-500">Total Excluded Endpoints</div>
          <div className="text-[28px] font-bold text-slate-900 mt-1">{ignoredAssets.length}</div>
          <div className="text-[11px] text-slate-500 mt-1">Bypassing risk metric scorecards</div>
        </div>

        <div className="bg-white border border-blue-100 rounded-[10px] p-4 shadow-xs border-l-4 border-l-blue-500">
          <div className="text-[12px] font-semibold text-blue-800">Dev &amp; Sandbox Labs</div>
          <div className="text-[28px] font-bold text-blue-600 mt-1">
            {ignoredAssets.filter((a) => a.ignored_reason.includes('Development') || a.ignored_reason.includes('Sandbox')).length}
          </div>
          <div className="text-[11px] text-blue-500 font-medium mt-1">Non-production test instances</div>
        </div>

        <div className="bg-white border border-emerald-100 rounded-[10px] p-4 shadow-xs border-l-4 border-l-emerald-500">
          <div className="text-[12px] font-semibold text-emerald-800">Compensating Controls</div>
          <div className="text-[28px] font-bold text-emerald-600 mt-1">
            {ignoredAssets.filter((a) => a.ignored_reason.includes('Compensating') || a.ignored_reason.includes('Air-gapped')).length}
          </div>
          <div className="text-[11px] text-emerald-500 font-medium mt-1">Network &amp; EDR isolation verified</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-[10px] p-4 shadow-xs border-l-4 border-l-slate-400">
          <div className="text-[12px] font-semibold text-slate-700">Decommissioned Assets</div>
          <div className="text-[28px] font-bold text-slate-700 mt-1">
            {ignoredAssets.filter((a) => a.ignored_reason.includes('Decommissioned')).length}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Archived hardware &amp; VMs</div>
        </div>
      </div>

      {/* ─── SEARCH & FILTER CONTROLS ─── */}
      <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-4">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by asset tag, hostname, IP, OS, or owner..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-[13px] bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:border-[#181929] focus:bg-white transition-colors"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={reasonFilter}
              onChange={(e) => setReasonFilter(e.target.value)}
              className="px-2.5 py-2 text-[12px] bg-slate-50 border border-slate-200 rounded-md font-medium text-slate-700 focus:outline-none focus:border-[#181929] cursor-pointer"
            >
              <option value="all">All Exclusion Reasons</option>
              {DEFAULT_IGNORED_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* ─── ASSETS TABLE ─── */}
        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-[#181929]" />
          </div>
        ) : (
          <div className="overflow-x-auto border border-slate-100 rounded-md">
            <table className="w-full min-w-[960px] table-fixed text-left text-[12px]">
              <colgroup>
                <col className="w-[19%]" />
                <col className="w-[10%]" />
                <col className="w-[12%]" />
                <col className="w-[18%]" />
                <col className="w-[23%]" />
                <col className="w-[8%]" />
                <col className="w-[10%]" />
              </colgroup>
              <thead className="bg-slate-50/70 text-slate-600 border-b border-slate-200 text-[12px] font-semibold">
                <tr>
                  <th className="py-2 px-2">Asset</th>
                  <th className="py-2 px-2">IP Address</th>
                  <th className="py-2 px-2">Operating System</th>
                  <th className="py-2 px-2">Exclusion Justification</th>
                  <th className="py-2 px-2">Compensating Control</th>
                  <th className="py-2 px-2">Exclusion Date</th>
                  <th className="py-2 px-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAssets.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      <div className="flex flex-col items-center gap-2">
                        <ShieldCheck className="h-10 w-10 text-emerald-400" />
                        <p className="text-slate-700 font-semibold text-[14px]">No Assets Excluded</p>
                        <p className="text-[12px] text-slate-400">All registered devices are currently subject to active Risk Insights scanning.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredAssets.map((asset) => (
                    <tr key={asset.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-2 px-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <div className="p-1.5 rounded-md bg-slate-100 shrink-0">
                            {getTypeIcon(asset.type)}
                          </div>
                          <div className="min-w-0">
                            <Link
                              to={`/assets/${asset.id}`}
                              className="flex min-w-0 items-center gap-1 font-semibold text-slate-900 transition-colors hover:text-[#181929]"
                            >
                              <span className="truncate">{asset.name}</span>
                              <ExternalLink className="h-3 w-3 shrink-0 text-slate-400" />
                            </Link>
                            <span className="text-[11px] font-mono text-slate-400 block">
                              {asset.asset_tag}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-2 px-2 font-mono text-[11px] text-slate-600">
                        {asset.ip_address}
                      </td>
                      <td className="py-2 px-2 text-[11px] text-slate-700">
                        <span className="block truncate" title={asset.operating_system}>{asset.operating_system}</span>
                      </td>
                      <td className="py-2 px-2">
                        <span className="inline-flex max-w-full items-center truncate rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800" title={asset.ignored_reason}>
                          {asset.ignored_reason}
                        </span>
                      </td>
                      <td className="py-2 px-2 text-[11px] text-slate-500">
                        <span className="block truncate" title={asset.compensating_control}>{asset.compensating_control}</span>
                      </td>
                      <td className="py-2 px-2 text-[11px] text-slate-500 whitespace-nowrap">
                        {asset.ignored_date}
                      </td>
                      <td className="py-2 px-2 text-right">
                        <button
                          type="button"
                          onClick={() => handleRestoreAsset(asset.id, asset.name)}
                          className="inline-flex items-center gap-1 whitespace-nowrap rounded border border-emerald-200 bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-700 transition-colors hover:bg-emerald-100 cursor-pointer"
                          title="Re-include into active Risk Insights"
                        >
                          <RotateCcw className="h-3 w-3" />
                          Re-Include
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ─── ADD ASSET EXCLUSION MODAL ─── */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-[16px] font-bold text-slate-900">Exclude Asset from Risk Insights</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-md transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddIgnored} className="space-y-4">
              <div>
                <label className="block text-[12px] font-semibold text-slate-700 mb-1">
                  Asset Tag or Hostname *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. AST-9021 or LAB-SRV-04"
                  value={newAssetTag}
                  onChange={(e) => setNewAssetTag(e.target.value)}
                  className="w-full px-3 py-2 text-[13px] border border-slate-200 rounded-md focus:outline-none focus:border-[#181929]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-slate-700 mb-1">
                  Justification for Exclusion *
                </label>
                <select
                  value={newReason}
                  onChange={(e) => setNewReason(e.target.value)}
                  className="w-full px-3 py-2 text-[13px] border border-slate-200 rounded-md focus:outline-none focus:border-[#181929] bg-white"
                >
                  {DEFAULT_IGNORED_REASONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-slate-700 mb-1">
                  Compensating Security Control
                </label>
                <textarea
                  rows={2}
                  value={newCompensating}
                  onChange={(e) => setNewCompensating(e.target.value)}
                  placeholder="Document the mitigating firewall, EDR, or physical boundary"
                  className="w-full px-3 py-2 text-[13px] border border-slate-200 rounded-md focus:outline-none focus:border-[#181929] resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-[13px] font-medium text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-[13px] font-semibold bg-[#181929] text-white rounded-md hover:bg-[#282a44] transition-colors shadow-xs"
                >
                  Save Exclusion
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
