import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertOctagon,
  AlertTriangle,
  Clock,
  Loader2,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import { riskInsightsApi } from '../api/client';
import type { SecurityInsightsResponse, SecurityInsightFinding } from '../types';

export default function InsightsPage() {
  const [data, setData] = useState<SecurityInsightsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [resolvedIds, setResolvedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await riskInsightsApi.securityInsights();
        setData(res);
      } catch (err) {
        console.error('Failed to load security insights:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleAcknowledge = (id: string) => {
    setResolvedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const filteredFindings = (data?.findings || []).filter((f: SecurityInsightFinding) => {
    if (categoryFilter === 'all') return true;
    return f.category === categoryFilter;
  });

  const getSeverityBadge = (sev: string) => {
    switch (sev) {
      case 'critical':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-100 text-red-800 border border-red-300">
            <AlertOctagon className="h-3 w-3" /> Critical
          </span>
        );
      case 'high':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-orange-100 text-orange-800 border border-orange-300">
            <AlertTriangle className="h-3 w-3" /> High
          </span>
        );
      case 'medium':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
            <Clock className="h-3 w-3" /> Medium
          </span>
        );
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#181929]" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-8 text-center text-slate-500">
        Failed to load security findings and recommendations.
      </div>
    );
  }

  return (
    <div className="p-6 max-w-[1440px] mx-auto space-y-6 font-sans">
      {/* ─── PAGE HEADER ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#181929]/10 border border-[#181929]/20 flex items-center justify-center text-[#181929] shrink-0">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
                Atlas Risk Insights &amp; Findings
              </h1>
              <span className="bg-[#181929]/10 text-[#181929] text-[11px] font-semibold px-2 py-0.5 rounded-md">
                Continuous Assessment
              </span>
            </div>
            <p className="text-[12px] text-slate-500">
              Automated hygiene audits, rogue device detections, and policy compliance exceptions
            </p>
          </div>
        </div>
      </div>

      {/* ─── SUMMARY SCORECARDS ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-4 shadow-xs">
          <div className="text-[12px] font-semibold text-slate-500">Total Insights Identified</div>
          <div className="text-[26px] font-bold text-slate-900 mt-1">{data.total_findings}</div>
          <div className="text-[11px] text-slate-500 mt-1">Across 57,842 endpoints</div>
        </div>

        <div className="bg-white border border-red-100 rounded-[10px] p-4 shadow-xs border-l-4 border-l-red-500">
          <div className="text-[12px] font-semibold text-red-800">Critical Exposures</div>
          <div className="text-[26px] font-bold text-red-600 mt-1">{data.critical_findings}</div>
          <div className="text-[11px] text-red-500 font-medium mt-1">Immediate exploitation risk</div>
        </div>

        <div className="bg-white border border-orange-100 rounded-[10px] p-4 shadow-xs border-l-4 border-l-orange-500">
          <div className="text-[12px] font-semibold text-orange-800">High Severity Findings</div>
          <div className="text-[26px] font-bold text-orange-600 mt-1">{data.high_findings}</div>
          <div className="text-[11px] text-orange-600 mt-1">Policy violations &amp; legacy protocols</div>
        </div>

        <div className="bg-white border border-emerald-100 rounded-[10px] p-4 shadow-xs border-l-4 border-l-emerald-500">
          <div className="text-[12px] font-semibold text-emerald-800">Fleet Hygiene Score</div>
          <div className="text-[26px] font-bold text-emerald-600 mt-1">{data.compliance_score} / 100</div>
          <div className="text-[11px] text-emerald-600 font-medium mt-1">↑ 3.2 pts vs last month</div>
        </div>
      </div>

      {/* ─── FILTER TABS ─── */}
      <div className="flex items-center gap-2 border-b border-[#e6e8eb] pb-3 text-[13px]">
        {[
          { key: 'all', label: 'All Findings' },
          { key: 'exposure', label: 'Exposure & Rogue Devices' },
          { key: 'compliance', label: 'OS & Lifecycle Compliance' },
          { key: 'security', label: 'Vulnerabilities & Privileges' },
          { key: 'hygiene', label: 'Asset Hygiene & Stale Data' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setCategoryFilter(tab.key)}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer ${
              categoryFilter === tab.key
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ─── FINDINGS LIST ─── */}
      <div className="space-y-4">
        {filteredFindings.map((finding) => {
          const isAcked = resolvedIds.has(finding.id);

          return (
            <div
              key={finding.id}
              className={`bg-white border rounded-[10px] p-5 shadow-xs transition-all ${
                isAcked
                  ? 'border-slate-200 opacity-60 bg-slate-50'
                  : finding.severity === 'critical'
                  ? 'border-red-200 hover:border-red-300'
                  : 'border-[#e6e8eb] hover:border-slate-300'
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    {getSeverityBadge(finding.severity)}
                    <span className="font-semibold text-[15px] text-slate-900 tracking-tight">
                      {finding.title}
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">
                      • Detected {finding.detected_at}
                    </span>
                  </div>

                  <p className="text-[13px] text-slate-600 leading-relaxed">
                    {finding.description}
                  </p>

                  {/* Impact Alert */}
                  <div className="bg-amber-50/70 border border-amber-200/80 rounded-md p-3 text-[12px] text-amber-900">
                    <span className="font-semibold">Security Impact: </span>
                    {finding.impact}
                  </div>

                  {/* Recommended Action */}
                  <div className="bg-slate-50 border border-slate-200 rounded-md p-3 text-[12px] text-slate-800 flex items-start gap-2">
                    <span className="font-semibold text-emerald-700 shrink-0">Remediation:</span>
                    <span>{finding.recommended_action}</span>
                  </div>
                </div>

                {/* Right Action Column */}
                <div className="flex lg:flex-col items-center lg:items-end justify-between gap-3 shrink-0 pt-2 lg:pt-0">
                  <div className="text-right">
                    <span className="text-[20px] font-mono font-bold text-slate-900 block">
                      {finding.affected_count.toLocaleString()}
                    </span>
                    <span className="text-[11px] text-slate-500 uppercase font-semibold">
                      Affected Assets
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      to="/assets"
                      className="px-3 py-1.5 text-[12px] font-medium text-slate-700 bg-white border border-[#e6e8eb] hover:bg-slate-50 rounded-md transition-colors flex items-center gap-1 shadow-xs"
                    >
                      <span>View Assets</span>
                      <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                    </Link>

                    <button
                      onClick={() => handleAcknowledge(finding.id)}
                      className={`px-3 py-1.5 text-[12px] font-medium rounded-md transition-colors cursor-pointer ${
                        isAcked
                          ? 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                          : 'bg-[#181929] text-white hover:bg-[#282a44] shadow-xs'
                      }`}
                    >
                      {isAcked ? 'Reopen Finding' : 'Acknowledge'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
