import { useEffect, useState } from 'react';
import {
  Shield,
  Search,
  Filter,
  Maximize2,
  Loader2,
  ArrowUpDown,
  CheckCircle,
  EyeOff,
  Eye,
  ExternalLink,
} from 'lucide-react';
import { riskInsightsApi } from '../api/client';
import type { VulnerableAssetsOverviewResponse, VulnerabilityItem } from '../types';
import VulnerabilitiesBySeverityMeter from '../components/charts/VulnerabilitiesBySeverityMeter';
import VulnerabilityTimelineChart from '../components/charts/VulnerabilityTimelineChart';
import DonutProgressWidget from '../components/charts/DonutProgressWidget';
import VendorAffectedProductsAccordion from '../components/charts/VendorAffectedProductsAccordion';

interface VulnerableAssetsPageProps {
  showIgnoredOnly?: boolean;
}

export default function VulnerableAssetsPage({ showIgnoredOnly = false }: VulnerableAssetsPageProps) {
  const [data, setData] = useState<VulnerableAssetsOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const [selectedCve, setSelectedCve] = useState<VulnerabilityItem | null>(null);
  const [sortField, setSortField] = useState<'cve_id' | 'risk_score' | 'affected_assets_count'>('risk_score');
  const [sortAsc, setSortAsc] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const res = await riskInsightsApi.vulnerableAssets({
        search: search || undefined,
        severity: selectedSeverity !== 'all' ? selectedSeverity : undefined,
        show_ignored: showIgnoredOnly,
      });
      setData(res);
      if (res.cves.length > 0 && !selectedCve) {
        setSelectedCve(res.cves[0]);
      }
    } catch (err) {
      console.error('Failed to load vulnerable assets data:', err);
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

  const handleToggleIgnore = async (cve: VulnerabilityItem, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await riskInsightsApi.ignoreVulnerability(cve.cve_id, !cve.is_ignored);
      showNotification(
        cve.is_ignored
          ? `Restored ${cve.cve_id} to active vulnerabilities.`
          : `Moved ${cve.cve_id} to ignored vulnerabilities.`
      );
      loadData();
    } catch {
      showNotification('Failed to update vulnerability status.');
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
        Failed to load vulnerable assets data.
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
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#181929]/10 text-[#181929] flex items-center justify-center shrink-0">
            <Shield className="h-5 w-5" />
          </div>
          <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
            Vulnerable assets
          </h1>
        </div>
      </div>

      {/* ─── TOP 3 KPI CARDS ─── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card 1: Vulnerabilities */}
        <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[14px] font-semibold text-slate-700">Vulnerabilities</span>
            <button type="button" className="p-1 text-slate-400 hover:text-slate-700 rounded transition-colors">
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-2 text-[38px] font-bold text-slate-900 tracking-tight leading-none">
            {data.total_vulnerabilities.toLocaleString()}
          </div>
        </div>

        {/* Card 2: New Vulnerabilities */}
        <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[14px] font-semibold text-slate-700">New Vulnerabilities</span>
            <button type="button" className="p-1 text-slate-400 hover:text-slate-700 rounded transition-colors">
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-2 text-[38px] font-bold text-slate-900 tracking-tight leading-none">
            {data.new_vulnerabilities.toLocaleString()}
          </div>
        </div>

        {/* Card 3: Vulnerable Assets */}
        <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[14px] font-semibold text-slate-700">Vulnerable Assets</span>
            <button type="button" className="p-1 text-slate-400 hover:text-slate-700 rounded transition-colors">
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-2 text-[38px] font-bold text-slate-900 tracking-tight leading-none">
            {data.vulnerable_assets.toLocaleString()}
          </div>
        </div>
      </div>

      {/* ─── ROW 1: CVE TABLE (LEFT) + VULNERABILITIES BY SEVERITY (RIGHT) ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: CVE Table (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-[#e6e8eb] rounded-[10px] p-5 shadow-xs flex flex-col justify-between">
          <div>
            {/* Filter Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-4">
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search CVE ID or software..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-[13px] bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:border-[#181929] focus:bg-white transition-colors"
                />
              </div>

              <div className="flex items-center gap-1.5 w-full sm:w-auto">
                <Filter className="h-3.5 w-3.5 text-slate-400" />
                <select
                  value={selectedSeverity}
                  onChange={(e) => setSelectedSeverity(e.target.value)}
                  className="px-2.5 py-1.5 text-[12px] bg-slate-50 border border-slate-200 rounded-md font-medium text-slate-700 focus:outline-none focus:border-[#181929] cursor-pointer"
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
                    <th
                      className="py-2.5 px-3 cursor-pointer hover:text-slate-900"
                      onClick={() => handleSort('cve_id')}
                    >
                      <div className="flex items-center gap-1">
                        <span>CVE</span>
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
                    <th
                      className="py-2.5 px-3 cursor-pointer hover:text-slate-900 text-right"
                      onClick={() => handleSort('affected_assets_count')}
                    >
                      <div className="flex items-center justify-end gap-1">
                        <span>Assets affected</span>
                        <ArrowUpDown className="h-3 w-3 text-slate-400" />
                      </div>
                    </th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sortedCves.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400">
                        No vulnerabilities found matching criteria.
                      </td>
                    </tr>
                  ) : (
                    sortedCves.map((cve) => {
                      const isSelected = selectedCve?.id === cve.id;
                      const isCritical = cve.severity.toLowerCase() === 'critical';
                      const isHigh = cve.severity.toLowerCase() === 'high';
                      const isMedium = cve.severity.toLowerCase() === 'medium';

                      return (
                        <tr
                          key={cve.id}
                          onClick={() => setSelectedCve(cve)}
                          className={`hover:bg-slate-50 transition-colors cursor-pointer ${
                            isSelected ? 'bg-[#181929]/5' : ''
                          }`}
                        >
                          <td className="py-2.5 px-3 font-medium text-slate-900">
                            {cve.cve_id}
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`w-2 h-2 rounded-full ${
                                  isCritical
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
                              className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold capitalize ${
                                isCritical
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
                          <td className="py-2.5 px-3 text-right font-mono text-slate-700 font-medium">
                            {cve.affected_assets_count}
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <button
                              type="button"
                              onClick={(e) => handleToggleIgnore(cve, e)}
                              className="p-1 text-slate-400 hover:text-slate-700 rounded transition-colors"
                              title={cve.is_ignored ? 'Unignore' : 'Ignore'}
                            >
                              {cve.is_ignored ? (
                                <Eye className="h-3.5 w-3.5 text-slate-600" />
                              ) : (
                                <EyeOff className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Details footer snippet */}
          {selectedCve && (
            <div className="mt-4 pt-3 border-t border-slate-100 text-[12px] text-slate-600 flex items-center justify-between">
              <div>
                <span className="font-semibold text-slate-800">{selectedCve.cve_id}: </span>
                <span>{selectedCve.title} ({selectedCve.affected_product})</span>
              </div>
              <a
                href={`https://nvd.nist.gov/vuln/detail/${selectedCve.cve_id}`}
                target="_blank"
                rel="noreferrer"
                className="text-[#181929] hover:underline inline-flex items-center gap-1 font-semibold shrink-0 ml-2"
              >
                <span>NVD Advisory</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          )}
        </div>

        {/* Right: Vulnerabilities by Severity (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-[#e6e8eb] rounded-[10px] p-5 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <h2 className="text-[15px] font-semibold text-slate-800">
              Vulnerabilities by Severity
            </h2>
            <button type="button" className="p-1 text-slate-400 hover:text-slate-700 rounded transition-colors">
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>
          <VulnerabilitiesBySeverityMeter data={data.vulnerabilities_by_severity} />
        </div>
      </div>

      {/* ─── ROW 2: TIMELINE (LEFT) + DONUT CHARTS & VENDORS (RIGHT) ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Vulnerable Assets Over Time (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-[#e6e8eb] rounded-[10px] p-5 shadow-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-3">
            <VulnerabilityTimelineChart data={data.vulnerable_assets_over_time} />
          </div>
        </div>

        {/* Right: Patch Info, Exploited in the wild, Vendor Products (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Donut Progress Widgets in a 2-col mini-grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <DonutProgressWidget
              title="Patch Info"
              primaryLabel="Available"
              primaryCount={data.patch_info['Available'] || 6420}
              primaryColor="#06b6d4"
              secondaryLabel="Unknown"
              secondaryCount={data.patch_info['Unknown'] || 2854}
            />

            <DonutProgressWidget
              title="Exploited in the wild"
              primaryLabel="Known"
              primaryCount={data.exploited_in_wild['Known'] || 412}
              primaryColor="#7c3aed"
              secondaryLabel="Unknown"
              secondaryCount={data.exploited_in_wild['Unknown'] || 8862}
            />
          </div>

          {/* Vendor > Affected Product Accordion */}
          <VendorAffectedProductsAccordion data={data.vendor_affected_products} />
        </div>
      </div>
    </div>
  );
}
