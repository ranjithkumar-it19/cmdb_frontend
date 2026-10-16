import { useEffect, useState } from 'react';
import {
  EyeOff,
  Eye,
  Search,
  Filter,
  Loader2,
  ArrowUpDown,
  CheckCircle,
  ShieldAlert,
  AlertTriangle,
  RotateCcw,
  ExternalLink,
  Info,
  Calendar,
  FileCheck2,
} from 'lucide-react';
import { riskInsightsApi } from '../api/client';
import type { VulnerableAssetsOverviewResponse, VulnerabilityItem } from '../types';

export default function IgnoredVulnerabilitiesPage() {
  const [data, setData] = useState<VulnerableAssetsOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const [sortField, setSortField] = useState<'cve_id' | 'risk_score' | 'affected_assets_count'>('risk_score');
  const [sortAsc, setSortAsc] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const loadData = async () => {
    try {
      const res = await riskInsightsApi.vulnerableAssets({
        search: search || undefined,
        severity: selectedSeverity !== 'all' ? selectedSeverity : undefined,
        show_ignored: true,
      });
      setData(res);
    } catch (err) {
      console.error('Failed to load ignored vulnerabilities data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [search, selectedSeverity]);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleRestore = async (cve: VulnerabilityItem, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await riskInsightsApi.ignoreVulnerability(cve.cve_id, false);
      showNotification(`Restored ${cve.cve_id} to active vulnerabilities.`);
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(cve.id);
        return next;
      });
      loadData();
    } catch {
      showNotification('Failed to restore vulnerability.');
    }
  };

  const handleBulkRestore = async () => {
    if (!data || selectedIds.size === 0) return;
    const cvesToRestore = data.cves.filter((c) => selectedIds.has(c.id));
    let count = 0;
    for (const cve of cvesToRestore) {
      try {
        await riskInsightsApi.ignoreVulnerability(cve.cve_id, false);
        count++;
      } catch {
        // continue
      }
    }
    showNotification(`Restored ${count} vulnerability/ies to active monitoring.`);
    setSelectedIds(new Set());
    loadData();
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (!data) return;
    if (selectedIds.size === data.cves.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(data.cves.map((c) => c.id)));
    }
  };

  const handleSort = (field: 'cve_id' | 'risk_score' | 'affected_assets_count') => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  const sortedCves = [...(data?.cves || [])].sort((a, b) => {
    if (sortField === 'cve_id') {
      return sortAsc ? a.cve_id.localeCompare(b.cve_id) : b.cve_id.localeCompare(a.cve_id);
    }
    if (sortField === 'risk_score') {
      return sortAsc ? a.risk_score - b.risk_score : b.risk_score - a.risk_score;
    }
    if (sortField === 'affected_assets_count') {
      return sortAsc ? a.affected_assets_count - b.affected_assets_count : b.affected_assets_count - a.affected_assets_count;
    }
    return 0;
  });

  const severityBreakdown = (data?.cves || []).reduce(
    (acc, cve) => {
      const sev = cve.severity.toLowerCase();
      acc[sev] = (acc[sev] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  if (loading && !data) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#181929]" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-8 text-center text-slate-500">
        Failed to load ignored vulnerabilities.
      </div>
    );
  }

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
            <EyeOff className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
                Ignored Vulnerabilities
              </h1>
              <span className="bg-slate-100 text-slate-700 text-[11px] font-semibold px-2 py-0.5 rounded-md">
                Risk Acceptance Exception List
              </span>
            </div>
            <p className="text-[12px] text-slate-500 mt-0.5">
              CVEs suppressed from compliance scores &amp; active alerting due to compensating controls or approved risk acceptance
            </p>
          </div>
        </div>

        {selectedIds.size > 0 && (
          <button
            type="button"
            onClick={handleBulkRestore}
            className="flex items-center gap-2 px-4 py-2 text-[13px] font-semibold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors shadow-sm cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            Restore {selectedIds.size} Selected CVE{selectedIds.size > 1 ? 's' : ''}
          </button>
        )}
      </div>

      {/* ─── POLICY BANNER ─── */}
      <div className="bg-gradient-to-r from-amber-50 to-orange-50/40 border border-amber-200 rounded-[10px] p-4 flex items-start gap-3.5">
        <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="text-[13px] font-semibold text-amber-900">
            Audit Exception Governance Notice
          </h4>
          <p className="text-[12px] text-amber-800 leading-relaxed">
            Suppressed CVEs bypass active risk review dashboards but remain present on target endpoints.
            Per enterprise policy, all ignored vulnerabilities must be reviewed quarterly to confirm that compensating
            firewall rules, network micro-segmentation, or vendor mitigation procedures remain active.
          </p>
        </div>
      </div>

      {/* ─── SCORECARD METRICS ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[12px] font-semibold text-slate-600">Suppressed CVEs</span>
            <FileCheck2 className="h-4 w-4 text-slate-400" />
          </div>
          <div className="text-[28px] font-bold text-slate-900 mt-1">{data.cves.length}</div>
          <div className="text-[11px] text-slate-500 mt-1">Total accepted exceptions</div>
        </div>

        <div className="bg-white border border-rose-100 rounded-[10px] p-4 shadow-xs border-l-4 border-l-rose-500">
          <div className="flex items-center justify-between text-rose-800">
            <span className="text-[12px] font-semibold">Critical Ignored</span>
            <ShieldAlert className="h-4 w-4 text-rose-500" />
          </div>
          <div className="text-[28px] font-bold text-rose-600 mt-1">
            {severityBreakdown['critical'] || 0}
          </div>
          <div className="text-[11px] text-rose-500 font-medium mt-1">Requires CISO quarterly sign-off</div>
        </div>

        <div className="bg-white border border-orange-100 rounded-[10px] p-4 shadow-xs border-l-4 border-l-orange-500">
          <div className="flex items-center justify-between text-orange-800">
            <span className="text-[12px] font-semibold">High Ignored</span>
            <AlertTriangle className="h-4 w-4 text-orange-500" />
          </div>
          <div className="text-[28px] font-bold text-orange-600 mt-1">
            {severityBreakdown['high'] || 0}
          </div>
          <div className="text-[11px] text-orange-600 mt-1">Compensating control active</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-[10px] p-4 shadow-xs border-l-4 border-l-slate-400">
          <div className="flex items-center justify-between text-slate-600">
            <span className="text-[12px] font-semibold">Medium / Low Ignored</span>
            <Info className="h-4 w-4 text-slate-400" />
          </div>
          <div className="text-[28px] font-bold text-slate-700 mt-1">
            {(severityBreakdown['medium'] || 0) + (severityBreakdown['low'] || 0)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Low risk operational tolerance</div>
        </div>
      </div>

      {/* ─── DATA TABLE & CONTROLS ─── */}
      <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-4">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Filter ignored CVE by ID, title, or vendor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-[13px] bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:border-[#181929] focus:bg-white transition-colors"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={selectedSeverity}
              onChange={(e) => setSelectedSeverity(e.target.value)}
              className="px-2.5 py-2 text-[12px] bg-slate-50 border border-slate-200 rounded-md font-medium text-slate-700 focus:outline-none focus:border-[#181929] cursor-pointer"
            >
              <option value="all">All Severities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto border border-slate-100 rounded-md">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-slate-50/70 text-slate-600 border-b border-slate-200 text-[12px] font-semibold">
              <tr>
                <th className="py-2.5 px-3 w-10">
                  <input
                    type="checkbox"
                    checked={data.cves.length > 0 && selectedIds.size === data.cves.length}
                    onChange={toggleSelectAll}
                    className="rounded border-slate-300 text-[#181929] focus:ring-[#181929] cursor-pointer"
                  />
                </th>
                <th
                  className="py-2.5 px-3 cursor-pointer hover:text-slate-900"
                  onClick={() => handleSort('cve_id')}
                >
                  <div className="flex items-center gap-1">
                    <span>CVE Identifier</span>
                    <ArrowUpDown className="h-3 w-3 text-slate-400" />
                  </div>
                </th>
                <th
                  className="py-2.5 px-3 cursor-pointer hover:text-slate-900"
                  onClick={() => handleSort('risk_score')}
                >
                  <div className="flex items-center gap-1">
                    <span>Risk Score</span>
                    <ArrowUpDown className="h-3 w-3 text-slate-400" />
                  </div>
                </th>
                <th className="py-2.5 px-3">Severity</th>
                <th className="py-2.5 px-3">Affected Product</th>
                <th className="py-2.5 px-3">Vendor</th>
                <th
                  className="py-2.5 px-3 cursor-pointer hover:text-slate-900 text-right"
                  onClick={() => handleSort('affected_assets_count')}
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Impacted Assets</span>
                    <ArrowUpDown className="h-3 w-3 text-slate-400" />
                  </div>
                </th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedCves.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <CheckCircle className="h-10 w-10 text-emerald-400" />
                      <p className="text-slate-700 text-[14px] font-semibold">No Ignored Vulnerabilities Found</p>
                      <p className="text-slate-400 text-[12px]">
                        All discovered CVEs are actively tracked in active vulnerability reports.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                sortedCves.map((cve) => {
                  const isSelected = selectedIds.has(cve.id);
                  const isCritical = cve.severity.toLowerCase() === 'critical';
                  const isHigh = cve.severity.toLowerCase() === 'high';
                  const isMedium = cve.severity.toLowerCase() === 'medium';

                  return (
                    <tr
                      key={cve.id}
                      className={`transition-colors ${isSelected ? 'bg-[#181929]/5' : 'hover:bg-slate-50/60'
                        }`}
                    >
                      <td className="py-2.5 px-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelect(cve.id)}
                          className="rounded border-slate-300 text-[#181929] focus:ring-[#181929] cursor-pointer"
                        />
                      </td>
                      <td className="py-2.5 px-3 font-medium text-slate-900">
                        <div className="flex items-center gap-2">
                          <EyeOff className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span>{cve.cve_id}</span>
                        </div>
                        <p className="text-[11px] text-slate-400 truncate max-w-[240px] mt-0.5">
                          {cve.title}
                        </p>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`w-2 h-2 rounded-full ${isCritical
                                ? 'bg-rose-500'
                                : isHigh
                                  ? 'bg-orange-500'
                                  : isMedium
                                    ? 'bg-amber-400'
                                    : 'bg-emerald-400'
                              }`}
                          />
                          <span className="font-mono font-medium text-slate-700">
                            {cve.risk_score.toFixed(1)}
                          </span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold capitalize ${isCritical
                              ? 'bg-rose-100 text-rose-700 border border-rose-200'
                              : isHigh
                                ? 'bg-orange-100 text-orange-700 border border-orange-200'
                                : isMedium
                                  ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                  : 'bg-slate-100 text-slate-700'
                            }`}
                        >
                          {cve.severity}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 text-[12px]">
                        {cve.affected_product}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 text-[12px]">
                        {cve.vendor}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-slate-700 font-medium">
                        {cve.affected_assets_count.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <a
                            href={`https://nvd.nist.gov/vuln/detail/${cve.cve_id}`}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1 text-slate-400 hover:text-blue-600 rounded transition-colors"
                            title="View NVD Reference"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                          <button
                            type="button"
                            onClick={(e) => handleRestore(cve, e)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded hover:bg-emerald-100 transition-colors cursor-pointer"
                            title="Restore to active monitoring"
                          >
                            <Eye className="h-3 w-3" />
                            Unignore
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer info */}
        {data.cves.length > 0 && (
          <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between text-[12px] text-slate-500 gap-2">
            <div className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              <span>
                Showing {sortedCves.length} ignored CVE{sortedCves.length > 1 ? 's' : ''} • Scheduled governance review in 28 days
              </span>
            </div>
            {selectedIds.size > 0 && (
              <span className="font-semibold text-emerald-600">
                {selectedIds.size} item{selectedIds.size > 1 ? 's' : ''} ready to restore
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
