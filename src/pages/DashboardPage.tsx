import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle,
  TrendingUp,
  Maximize2,
  Loader2,
  ExternalLink,
} from 'lucide-react';
import { riskInsightsApi } from '../api/client';
import type { AcmeRiskReviewResponse } from '../types';
import AssetsLifecycleBarChart from '../components/charts/AssetsLifecycleBarChart';
import UsersByDepartmentDonut from '../components/charts/UsersByDepartmentDonut';
import DepartmentVulnHorizontalChart from '../components/charts/DepartmentVulnHorizontalChart';
import ServersAtRiskGauge from '../components/charts/ServersAtRiskGauge';

export default function DashboardPage() {
  const [data, setData] = useState<AcmeRiskReviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState<string | null>(null);
  const navigate = useNavigate();

  const loadData = async () => {
    try {
      const res = await riskInsightsApi.acmeRiskReview();
      setData(res);
    } catch (err) {
      console.error('Failed to load risk review data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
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
        Failed to load telemetry. Please ensure the backend is running.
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


      {/* ─── TOP 3 KPI METRIC CARDS ─── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card 1: Assets */}
        <div
          onClick={() => navigate('/assets')}
          className="bg-white border border-[#e6e8eb] rounded-[10px] p-5 shadow-xs hover:border-slate-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[14px] font-semibold text-slate-700">Assets</span>
            <button
              type="button"
              className="p-1 text-slate-400 hover:text-slate-700 rounded transition-colors"
              title="Maximize"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-2 text-[38px] font-bold text-slate-900 tracking-tight leading-none">
            {data.total_assets.toLocaleString()}
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-[12px] font-medium text-emerald-600">
            <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-50">
              <TrendingUp className="h-3 w-3" />
              <span>+{data.assets_trend_pct}%</span>
            </div>
            <span className="text-slate-400">last 30 days</span>
          </div>
        </div>

        {/* Card 2: Software Titles */}
        <div
          onClick={() => navigate('/software')}
          className="bg-white border border-[#e6e8eb] rounded-[10px] p-5 shadow-xs hover:border-slate-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[14px] font-semibold text-slate-700">Software Titles</span>
            <button
              type="button"
              className="p-1 text-slate-400 hover:text-slate-700 rounded transition-colors"
              title="Maximize"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-2 text-[38px] font-bold text-slate-900 tracking-tight leading-none">
            {data.total_software_titles.toLocaleString()}
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-[12px] font-medium text-emerald-600">
            <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-50">
              <TrendingUp className="h-3 w-3" />
              <span>+{data.software_trend_pct}%</span>
            </div>
            <span className="text-slate-400">last 30 days</span>
          </div>
        </div>

        {/* Card 3: Users */}
        <div
          onClick={() => navigate('/users')}
          className="bg-white border border-[#e6e8eb] rounded-[10px] p-5 shadow-xs hover:border-slate-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[14px] font-semibold text-slate-700">Users</span>
            <button
              type="button"
              className="p-1 text-slate-400 hover:text-slate-700 rounded transition-colors"
              title="Maximize"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-2 text-[38px] font-bold text-slate-900 tracking-tight leading-none">
            {data.total_users.toLocaleString()}
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-[12px] font-medium text-emerald-600">
            <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-50">
              <TrendingUp className="h-3 w-3" />
              <span>+{data.users_trend_pct}%</span>
            </div>
            <span className="text-slate-400">last 30 days</span>
          </div>
        </div>
      </div>

      {/* ─── ROW 1 OF CHARTS ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Assets Lifecycle Progression Over Time (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-[#e6e8eb] rounded-[10px] p-5 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <h2 className="text-[15px] font-semibold text-slate-800">
              Assets Lifecycle Progression Over Time
            </h2>
            <button
              type="button"
              className="p-1 text-slate-400 hover:text-slate-700 rounded transition-colors"
              title="Maximize"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>
          <AssetsLifecycleBarChart data={data.lifecycle_progression} />
        </div>

        {/* Right: Users by Department (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-[#e6e8eb] rounded-[10px] p-5 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <h2 className="text-[15px] font-semibold text-slate-800">
              Users by Department
            </h2>
            <button
              type="button"
              className="p-1 text-slate-400 hover:text-slate-700 rounded transition-colors"
              title="Maximize"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>
          <UsersByDepartmentDonut data={data.users_by_department} />
        </div>
      </div>

      {/* ─── ROW 2 OF CHARTS ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Assets with Vulnerabilities by Department (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-[#e6e8eb] rounded-[10px] p-5 shadow-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-4">
            <div className="w-full">
              <DepartmentVulnHorizontalChart dataBySeverity={data.vulnerabilities_by_department} />
            </div>
            <button
              type="button"
              onClick={() => navigate('/risk-insights/vulnerable-assets')}
              className="p-1 text-slate-400 hover:text-slate-700 rounded transition-colors shrink-0 ml-2"
              title="Go to Vulnerable Assets"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Right: Servers at Risk by Severity (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-[#e6e8eb] rounded-[10px] p-5 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <h2 className="text-[15px] font-semibold text-slate-800">
              Servers at Risk by Severity
            </h2>
            <button
              type="button"
              className="p-1 text-slate-400 hover:text-slate-700 rounded transition-colors"
              title="Maximize"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>
          <ServersAtRiskGauge data={data.servers_at_risk_by_severity} />
        </div>
      </div>
    </div>
  );
}
