import { useEffect, useState } from 'react';
import {
  ShieldAlert,
  Search,
  Filter,
  Loader2,
  ArrowUpDown,
  CheckCircle,
  EyeOff,
  ExternalLink,
  Bug,
  AlertTriangle,
  TrendingUp,
  Flame,
} from 'lucide-react';
import { riskInsightsApi } from '../api/client';
import type { VulnerableAssetsOverviewResponse, VulnerabilityItem } from '../types';

export default function ActiveVulnerabilitiesPage() {
  const [data, setData] = useState<VulnerableAssetsOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const [expandedCve, setExpandedCve] = useState<string | null>(null);
  const [sortField, setSortField] = useState<'cve_id' | 'risk_score' | 'affected_assets_count'>('risk_score');
  const [sortAsc, setSortAsc] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const res = await riskInsightsApi.vulnerableAssets({
        search: search || undefined,
        severity: selectedSeverity !== 'all' ? selectedSeverity : undefined,
        show_ignored: false,
      });
      setData(res);
    } catch (err) {
      console.error('Failed to load active vulnerabilities data:', err);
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

  const handleIgnore = async (cve: VulnerabilityItem, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await riskInsightsApi.ignoreVulnerability(cve.cve_id, true);
      showNotification(`Moved ${cve.cve_id} to ignored vulnerabilities.`);
      loadData();
    } catch {
      showNotification('Failed to ignore vulnerability.');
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

  // Severity counts
  const severityCounts = (data?.cves || []).reduce(
    (acc, cve) => {
      const sev = cve.severity.toLowerCase();
      acc[sev] = (acc[sev] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  // Top exploitable (those with exploited_in_wild flag)
  const exploitedCount = (data?.cves || []).filter((c) => c.exploited_in_wild).length;
  // Patchable
  const patchableCount = (data?.cves || []).filter((c) => c.patch_available).length;

  const getSeverityColor = (sev: string) => {
    switch (sev.toLowerCase()) {
      case 'critical': return { bg: 'bg-rose-500', text: 'text-rose-700', badge: 'bg-rose-100 text-rose-700 border-rose-200' };
      case 'high': return { bg: 'bg-orange-500', text: 'text-orange-700', badge: 'bg-orange-100 text-orange-700 border-orange-200' };
      case 'medium': return { bg: 'bg-amber-400', text: 'text-amber-800', badge: 'bg-amber-100 text-amber-800 border-amber-200' };
      default: return { bg: 'bg-emerald-400', text: 'text-slate-700', badge: 'bg-slate-100 text-slate-700 border-slate-200' };
    }
  };

  if (loading && !data) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-rose-500" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-8 text-center text-slate-500">
        Failed to load active vulnerabilities data.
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
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
              Active Vulnerabilities
            </h1>
            <p className="text-[12px] text-slate-500 mt-0.5">
              CVE-centric vulnerability tracking — all unresolved threats currently impacting your environment
            </p>
          </div>
        </div>
      </div>

      {/* ─── TOP KPI ROW ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-4 shadow-xs">
          <div className="flex items-center gap-2 text-[12px] font-semibold text-slate-500">
            <Bug className="h-3.5 w-3.5" />
            Total Active CVEs
          </div>
          <div className="text-[28px] font-bold text-slate-900 mt-1">{data.cves.length}</div>
        </div>

        <div className="bg-white border border-red-100 rounded-[10px] p-4 shadow-xs border-l-4 border-l-red-500">
          <div className="text-[12px] font-semibold text-red-800">Critical</div>
          <div className="text-[28px] font-bold text-red-600 mt-1">{severityCounts['critical'] || 0}</div>
          <div className="text-[11px] text-red-500 font-medium mt-1">Immediate action required</div>
        </div>

        <div className="bg-white border border-orange-100 rounded-[10px] p-4 shadow-xs border-l-4 border-l-orange-500">
          <div className="text-[12px] font-semibold text-orange-800">High</div>
          <div className="text-[28px] font-bold text-orange-600 mt-1">{severityCounts['high'] || 0}</div>
          <div className="text-[11px] text-orange-600 mt-1">Priority remediation</div>
        </div>

        <div className="bg-white border border-purple-100 rounded-[10px] p-4 shadow-xs border-l-4 border-l-purple-500">
          <div className="flex items-center gap-1 text-[12px] font-semibold text-purple-800">
            <Flame className="h-3 w-3" />
            Exploited in Wild
          </div>
          <div className="text-[28px] font-bold text-purple-600 mt-1">{exploitedCount}</div>
          <div className="text-[11px] text-purple-500 font-medium mt-1">Known active exploitation</div>
        </div>

        <div className="bg-white border border-cyan-100 rounded-[10px] p-4 shadow-xs border-l-4 border-l-cyan-500">
          <div className="flex items-center gap-1 text-[12px] font-semibold text-cyan-800">
            <TrendingUp className="h-3 w-3" />
            Patch Available
          </div>
          <div className="text-[28px] font-bold text-cyan-600 mt-1">{patchableCount}</div>
          <div className="text-[11px] text-cyan-600 mt-1">Ready for remediation</div>
        </div>
      </div>

      {/* ─── FILTER BAR ─── */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by CVE ID, product, or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-[13px] bg-white border border-slate-200 rounded-md focus:outline-none focus:border-rose-400 focus:bg-white transition-colors shadow-xs"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="h-3.5 w-3.5 text-slate-400" />
          <select
            value={selectedSeverity}
            onChange={(e) => setSelectedSeverity(e.target.value)}
            className="px-2.5 py-2 text-[12px] bg-white border border-slate-200 rounded-md font-medium text-slate-700 focus:outline-none focus:border-rose-400 cursor-pointer shadow-xs"
          >
            <option value="all">All Severities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      {/* ─── CVE LIST (Card-style expandable) ─── */}
      <div className="space-y-3">
        {/* Column headers */}
        <div className="hidden lg:grid grid-cols-12 gap-3 px-5 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
          <div
            className="col-span-3 flex items-center gap-1 cursor-pointer hover:text-slate-800"
            onClick={() => handleSort('cve_id')}
          >
            CVE Identifier <ArrowUpDown className="h-3 w-3" />
          </div>
          <div className="col-span-2">Affected Product</div>
          <div className="col-span-1">Severity</div>
          <div
            className="col-span-2 flex items-center gap-1 cursor-pointer hover:text-slate-800"
            onClick={() => handleSort('risk_score')}
          >
            Risk Score <ArrowUpDown className="h-3 w-3" />
          </div>
          <div
            className="col-span-2 flex items-center gap-1 cursor-pointer hover:text-slate-800 justify-end"
            onClick={() => handleSort('affected_assets_count')}
          >
            Assets <ArrowUpDown className="h-3 w-3" />
          </div>
          <div className="col-span-2 text-right">Actions</div>
        </div>

        {sortedCves.length === 0 ? (
          <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-12 text-center shadow-xs">
            <div className="flex flex-col items-center gap-2">
              <CheckCircle className="h-12 w-12 text-emerald-300" />
              <p className="text-slate-600 text-[15px] font-semibold">All Clear!</p>
              <p className="text-slate-400 text-[13px]">No active vulnerabilities match your current filter criteria.</p>
            </div>
          </div>
        ) : (
          sortedCves.map((cve) => {
            const colors = getSeverityColor(cve.severity);
            const isExpanded = expandedCve === cve.id;

            return (
              <div
                key={cve.id}
                className={`bg-white border rounded-[10px] shadow-xs transition-all cursor-pointer ${
                  cve.severity.toLowerCase() === 'critical'
                    ? 'border-red-200 hover:border-red-300'
                    : 'border-[#e6e8eb] hover:border-slate-300'
                }`}
                onClick={() => setExpandedCve(isExpanded ? null : cve.id)}
              >
                {/* Main Row */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 p-4 lg:px-5 items-center">
                  <div className="lg:col-span-3">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${colors.bg} shrink-0`} />
                      <span className="font-semibold text-slate-900 text-[14px]">{cve.cve_id}</span>
                      {cve.exploited_in_wild && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-700 border border-purple-200">
                          <Flame className="h-2.5 w-2.5" /> EXPLOITED
                        </span>
                      )}
                    </div>
                    <p className="text-[12px] text-slate-500 mt-0.5 truncate lg:max-w-[280px]">
                      {cve.title}
                    </p>
                  </div>
                  <div className="lg:col-span-2 text-[12px] text-slate-600">
                    <span className="text-slate-400 lg:hidden">Product: </span>
                    {cve.affected_product}
                  </div>
                  <div className="lg:col-span-1">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold capitalize border ${colors.badge}`}
                    >
                      {cve.severity}
                    </span>
                  </div>
                  <div className="lg:col-span-2">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden max-w-[100px]">
                        <div
                          className={`h-full rounded-full ${colors.bg}`}
                          style={{ width: `${Math.min(cve.risk_score * 10, 100)}%` }}
                        />
                      </div>
                      <span className="font-mono font-bold text-[13px] text-slate-800">
                        {cve.risk_score.toFixed(1)}
                      </span>
                    </div>
                  </div>
                  <div className="lg:col-span-2 lg:text-right">
                    <span className="font-mono font-medium text-slate-700 text-[14px]">
                      {cve.affected_assets_count.toLocaleString()}
                    </span>
                    <span className="text-[11px] text-slate-400 ml-1 lg:hidden">assets</span>
                  </div>
                  <div className="lg:col-span-2 flex items-center justify-end gap-1.5">
                    <a
                      href={`https://nvd.nist.gov/vuln/detail/${cve.cve_id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1.5 text-slate-400 hover:text-blue-600 rounded transition-colors"
                      title="View NVD Advisory"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={(e) => handleIgnore(cve, e)}
                      className="p-1.5 text-slate-400 hover:text-slate-700 rounded transition-colors cursor-pointer"
                      title="Suppress this vulnerability"
                    >
                      <EyeOff className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Expanded Detail */}
                {isExpanded && (
                  <div className="px-5 pb-4 pt-0 border-t border-slate-100">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-3">
                      <div className="space-y-2">
                        <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Description</div>
                        <p className="text-[13px] text-slate-700 leading-relaxed">
                          {cve.description || 'No detailed description available for this CVE entry.'}
                        </p>
                      </div>
                      <div className="space-y-3">
                        <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Details</div>
                        <div className="grid grid-cols-2 gap-2 text-[12px]">
                          <div className="bg-slate-50 rounded-md p-2.5">
                            <span className="text-slate-500 block">Vendor</span>
                            <span className="font-medium text-slate-800">{cve.vendor}</span>
                          </div>
                          <div className="bg-slate-50 rounded-md p-2.5">
                            <span className="text-slate-500 block">Published</span>
                            <span className="font-medium text-slate-800">
                              {cve.published_at
                                ? new Date(cve.published_at).toLocaleDateString()
                                : 'Unknown'}
                            </span>
                          </div>
                          <div className="bg-slate-50 rounded-md p-2.5">
                            <span className="text-slate-500 block">Patch Available</span>
                            <span className={`font-medium ${cve.patch_available ? 'text-emerald-700' : 'text-amber-700'}`}>
                              {cve.patch_available ? 'Yes' : 'No'}
                            </span>
                          </div>
                          <div className="bg-slate-50 rounded-md p-2.5">
                            <span className="text-slate-500 block">Exploited in Wild</span>
                            <span className={`font-medium ${cve.exploited_in_wild ? 'text-red-700' : 'text-slate-600'}`}>
                              {cve.exploited_in_wild ? 'Yes — Active' : 'No'}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Recommended Action</div>
                        <div className="bg-emerald-50 border border-emerald-200 rounded-md p-3 text-[12px] text-emerald-900">
                          {cve.patch_available
                            ? `Apply the latest security patch from ${cve.vendor} for ${cve.affected_product}. Prioritize systems in production.`
                            : `No patch currently available. Apply compensating controls: network segmentation, enhanced monitoring, and restrict access to ${cve.affected_product}.`}
                        </div>
                        {cve.severity.toLowerCase() === 'critical' && (
                          <div className="bg-red-50 border border-red-200 rounded-md p-3 text-[12px] text-red-800 flex items-start gap-2">
                            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                            <span>
                              <span className="font-semibold">Critical Alert:</span> This vulnerability poses immediate
                              exploitation risk. Schedule emergency remediation within 24-48 hours.
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Footer count */}
      {sortedCves.length > 0 && (
        <div className="text-center text-[12px] text-slate-400 pb-2">
          Showing {sortedCves.length} active vulnerabilit{sortedCves.length === 1 ? 'y' : 'ies'} • Click a row to expand details
        </div>
      )}
    </div>
  );
}
