import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { dashboardApi, discoveryApi } from '../api/client';
import type { DashboardSummary, DiscoveryJob } from '../types';
import {
  Server, Monitor, Package,
  AlertTriangle, History, Loader2, Play, CheckCircle2,
  ArrowRight, RefreshCw, Cpu
} from 'lucide-react';

export default function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [recentJobs, setRecentJobs] = useState<DiscoveryJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const navigate = useNavigate();

  const loadData = async () => {
    try {
      const [sumRes, jobsRes] = await Promise.all([
        dashboardApi.summary(),
        discoveryApi.listJobs(),
      ]);
      setSummary(sumRes);
      setRecentJobs(jobsRes.slice(0, 5));
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#0057d2]" />
      </div>
    );
  }

  return (
    <div className="space-y-0">
      {/* ─── BAND 1: HIGHLIGHT HERO BAND (#ebf8ff, square 0px corners) ─── */}

      {/* ─── BAND 2: CANVAS GROUND (#ffffff) - Core KPI Cards ─── */}
      <section className="bg-[#ffffff] py-8 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Total Assets */}
            <div
              onClick={() => navigate('/assets')}
              className="bg-[#ffffff] border border-[#d8dcde] rounded-[8px] p-6 hover:border-[#0057d2] transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-medium text-[#475e75]">Total Managed Assets</span>
                <Server className="h-5 w-5 text-[#0057d2]" />
              </div>
              <div className="mt-3 text-[36px] font-semibold text-[#000000] leading-none">
                {summary?.total_assets || 0}
              </div>
              <div className="mt-2 text-[13px] text-[#107e3e] flex items-center gap-1 font-medium">
                <span>{summary?.active_assets || 0} active</span>
                <span className="text-[#8997a5]">/</span>
                <span className="text-[#545454]">{summary?.offline_assets || 0} offline</span>
              </div>
            </div>

            {/* Software Catalog */}
            <div
              onClick={() => navigate('/software')}
              className="bg-[#ffffff] border border-[#d8dcde] rounded-[8px] p-6 hover:border-[#0057d2] transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-medium text-[#475e75]">Software Catalog</span>
                <Package className="h-5 w-5 text-[#0057d2]" />
              </div>
              <div className="mt-3 text-[36px] font-semibold text-[#000000] leading-none">
                {summary?.total_software_products || 0}
              </div>
              <div className="mt-2 text-[13px] text-[#545454]">
                {summary?.total_software_installations || 0} recognized installations
              </div>
            </div>

            {/* Discovery Jobs */}
            <div
              onClick={() => navigate('/discovery')}
              className="bg-[#ffffff] border border-[#d8dcde] rounded-[8px] p-6 hover:border-[#0057d2] transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-medium text-[#475e75]">Discovery Pipeline</span>
                <Play className="h-5 w-5 text-[#0057d2]" />
              </div>
              <div className="mt-3 text-[36px] font-semibold text-[#000000] leading-none">
                {summary?.total_discovery_jobs || 0}
              </div>
              <div className="mt-2 text-[13px] text-[#545454]">
                {summary?.recent_jobs_count || 0} executed recently
              </div>
            </div>

            {/* CMDB Change Events */}
            <div
              onClick={() => navigate('/audit')}
              className="bg-[#ffffff] border border-[#d8dcde] rounded-[8px] p-6 hover:border-[#0057d2] transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-medium text-[#475e75]">Audit & Changes</span>
                <History className="h-5 w-5 text-[#0057d2]" />
              </div>
              <div className="mt-3 text-[36px] font-semibold text-[#000000] leading-none">
                {summary?.recent_changes_count || 0}
              </div>
              <div className="mt-2 text-[13px] text-[#545454]">
                Reconciliation delta tracking
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── BAND 3: CHROME BAND (#f5f6f7, square 0px corners) - Distributions & Stats ─── */}
      <section className="bg-[#f5f6f7] border-y border-[#e1e4e8] py-8 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Asset Classification Breakdown */}
            <div className="bg-[#ffffff] border border-[#d8dcde] rounded-[8px] p-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#e1e4e8] mb-5">
                <div>
                  <h2 className="text-[18px] font-semibold text-[#000000]">Asset Type Classification</h2>
                  <p className="text-[13px] text-[#475e75]">Breakdown by physical, virtual, and network tier</p>
                </div>
                <Monitor className="h-5 w-5 text-[#545454]" />
              </div>

              <div className="space-y-4">
                {Object.entries(summary?.asset_types_distribution || {}).map(([type, count]) => {
                  const total = summary?.total_assets || 1;
                  const pct = Math.round((count / total) * 100);
                  return (
                    <div key={type} className="space-y-1.5">
                      <div className="flex justify-between text-[13px]">
                        <span className="font-medium text-[#223548] capitalize">{type.replace('_', ' ')}</span>
                        <span className="text-[#475e75] font-mono">{count} ({pct}%)</span>
                      </div>
                      <div className="h-2 w-full bg-[#eaecee] rounded-[4px] overflow-hidden">
                        <div
                          className="h-full bg-[#0057d2] transition-all duration-500 rounded-[4px]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Operating System Landscape */}
            <div className="bg-[#ffffff] border border-[#d8dcde] rounded-[8px] p-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#e1e4e8] mb-5">
                <div>
                  <h2 className="text-[18px] font-semibold text-[#000000]">Operating System Landscape</h2>
                  <p className="text-[13px] text-[#475e75]">Normalized host platforms across data center and client fleet</p>
                </div>
                <Cpu className="h-5 w-5 text-[#545454]" />
              </div>

              <div className="space-y-4">
                {Object.entries(summary?.operating_systems_distribution || {}).map(([os, count]) => {
                  const total = summary?.total_assets || 1;
                  const pct = Math.round((count / total) * 100);
                  return (
                    <div key={os} className="space-y-1.5">
                      <div className="flex justify-between text-[13px]">
                        <span className="font-medium text-[#223548]">{os}</span>
                        <span className="text-[#475e75] font-mono">{count} ({pct}%)</span>
                      </div>
                      <div className="h-2 w-full bg-[#eaecee] rounded-[4px] overflow-hidden">
                        <div
                          className="h-full bg-[#0040b0] transition-all duration-500 rounded-[4px]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── BAND 4: CANVAS GROUND (#ffffff) - Recent Jobs & Audit Trail ─── */}
      <section className="bg-[#ffffff] py-8 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Discovery Jobs Column (2 spans) */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-[20px] font-semibold text-[#000000]">Recent Discovery Executions</h2>
                <p className="text-[13px] text-[#475e75]">Latest automated scans and target network crawls</p>
              </div>
              <button
                onClick={() => navigate('/discovery')}
                className="text-[14px] font-medium text-[#0057d2] hover:underline flex items-center gap-1"
              >
                <span>View All Jobs</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="border border-[#d8dcde] rounded-[8px] overflow-hidden">
              <table className="w-full text-left text-[14px]">
                <thead className="bg-[#f5f6f7] text-[#545454] border-b border-[#d8dcde] font-medium text-[13px]">
                  <tr>
                    <th className="py-3 px-4">Job ID</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Targets</th>
                    <th className="py-3 px-4">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e1e4e8]">
                  {recentJobs.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-6 text-center text-[#545454]">
                        No discovery jobs recorded yet.
                      </td>
                    </tr>
                  ) : (
                    recentJobs.map((job) => (
                      <tr key={job.id} className="hover:bg-[#f5f6f7] transition-colors">
                        <td className="py-3 px-4 font-mono text-[12px] text-[#000000]">
                          {job.id.substring(0, 8)}...
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[4px] text-[12px] font-medium ${job.status === 'succeeded'
                              ? 'bg-[#e8f5e9] text-[#107e3e]'
                              : job.status === 'running'
                                ? 'bg-[#ebf8ff] text-[#0057d2]'
                                : job.status === 'failed'
                                  ? 'bg-[#ffebee] text-[#ba0517]'
                                  : 'bg-[#f5f6f7] text-[#545454]'
                              }`}
                          >
                            {job.status === 'succeeded' && <CheckCircle2 className="h-3 w-3" />}
                            {job.status === 'running' && <Loader2 className="h-3 w-3 animate-spin" />}
                            {job.status === 'failed' && <AlertTriangle className="h-3 w-3" />}
                            <span className="capitalize">{job.status}</span>
                          </span>
                        </td>
                        <td className="py-3 px-4 text-[#223548]">
                          {job.processed_targets} / {job.total_targets}
                        </td>
                        <td className="py-3 px-4 text-[#545454] text-[12px]">
                          {new Date(job.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Activity Stream Column (1 span) */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-[20px] font-semibold text-[#000000]">Recent Activity</h2>
                <p className="text-[13px] text-[#475e75]">Asset modification timeline</p>
              </div>
              <button
                onClick={() => navigate('/audit')}
                className="text-[14px] font-medium text-[#0057d2] hover:underline"
              >
                Log
              </button>
            </div>

            <div className="bg-[#ffffff] border border-[#d8dcde] rounded-[8px] p-4 divide-y divide-[#e1e4e8]">
              {summary?.recent_activities?.length ? (
                summary.recent_activities.slice(0, 5).map((act, i) => (
                  <div key={i} className="py-3 first:pt-1 last:pb-1">
                    <div className="text-[13px] font-medium text-[#000000]">{act.title}</div>
                    <div className="text-[12px] text-[#475e75] mt-0.5">{act.detail}</div>
                    <div className="text-[11px] text-[#8997a5] mt-1">
                      {act.actor} • {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-[13px] text-[#545454]">
                  No changes recorded yet.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
