import { useEffect, useState } from 'react';
import {
  Monitor,
  ShieldCheck,
  AlertTriangle,
  Clock,
  Search,
  Download,
  Loader2,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Flame,
} from 'lucide-react';
import { riskInsightsApi } from '../api/client';
import type { OSLifecycleResponse, OSAssetItem } from '../types';

export default function OSLifecyclePage() {
  const [data, setData] = useState<OSLifecycleResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [familyFilter, setFamilyFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await riskInsightsApi.osLifecycle();
        setData(res);
      } catch (err) {
        console.error('Failed to load OS lifecycle data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleExport = () => {
    if (!data) return;
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [
        'Hostname,IP Address,Operating System,Version,Family,Support Status,EOL Date,Win 11 Ready,Asset Type',
        ...filteredSystems.map(
          (s) =>
            `"${s.hostname}","${s.ip_address}","${s.operating_system}","${s.os_version}","${s.os_family}","${s.support_status}","${s.eol_date}","${s.win11_ready ?? 'N/A'}","${s.asset_type}"`
        ),
      ].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `atlas_os_lifecycle_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredSystems = (data?.systems || []).filter((s: OSAssetItem) => {
    const matchesSearch =
      s.hostname.toLowerCase().includes(search.toLowerCase()) ||
      s.ip_address.toLowerCase().includes(search.toLowerCase()) ||
      s.operating_system.toLowerCase().includes(search.toLowerCase());
    const matchesFamily = familyFilter === 'all' || s.os_family === familyFilter;
    const matchesStatus = statusFilter === 'all' || s.support_status === statusFilter;
    return matchesSearch && matchesFamily && matchesStatus;
  });

  const getSupportBadge = (status: string) => {
    switch (status) {
      case 'supported':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <ShieldCheck className="h-3 w-3" /> Fully Supported
          </span>
        );
      case 'extended':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="h-3 w-3" /> Extended Support
          </span>
        );
      case 'end_of_life':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-orange-50 text-orange-700 border border-orange-200">
            <AlertTriangle className="h-3 w-3" /> End of Life (EOL)
          </span>
        );
      case 'end_of_support':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-red-50 text-red-700 border border-red-200 animate-pulse">
            <Flame className="h-3 w-3 text-red-600" /> End of Support (EOS)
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
        Failed to load OS Lifecycle telemetry.
      </div>
    );
  }

  return (
    <div className="p-6 max-w-[1440px] mx-auto space-y-6 font-sans">
      {/* ─── PAGE HEADER ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#181929]/10 border border-[#181929]/20 flex items-center justify-center text-[#181929] shrink-0">
            <Monitor className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
                Operating System Lifecycle
              </h1>
              <span className="bg-[#181929]/10 text-[#181929] text-[11px] font-semibold px-2 py-0.5 rounded-md">
                Atlas Intelligence
              </span>
            </div>
            <p className="text-[12px] text-slate-500">
              Fleet OS distribution, End-of-Life (EOL) countdown, and Windows 11 hardware readiness
            </p>
          </div>
        </div>

        <button
          onClick={handleExport}
          className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold text-slate-700 bg-white border border-[#e6e8eb] hover:bg-slate-50 rounded-md transition-colors cursor-pointer shadow-xs self-start sm:self-auto"
        >
          <Download className="h-3.5 w-3.5 text-slate-500" />
          Export OS Audit
        </button>
      </div>



      {/* ─── SUMMARY KPI CARDS ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-4 shadow-xs">
          <div className="text-[12px] font-semibold text-slate-500">Total OS Instances</div>
          <div className="text-[26px] font-bold text-slate-900 mt-1">
            {data.total_systems.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Active scanned endpoints</div>
        </div>

        <div className="bg-white border border-emerald-100 rounded-[10px] p-4 shadow-xs border-l-4 border-l-emerald-500">
          <div className="text-[12px] font-semibold text-emerald-800">Fully Supported</div>
          <div className="text-[26px] font-bold text-emerald-700 mt-1">
            {data.fully_supported.toLocaleString()}
          </div>
          <div className="text-[11px] text-emerald-600 mt-1">
            {((data.fully_supported / data.total_systems) * 100).toFixed(1)}% of total fleet
          </div>
        </div>

        <div className="bg-white border border-amber-100 rounded-[10px] p-4 shadow-xs border-l-4 border-l-amber-500">
          <div className="text-[12px] font-semibold text-amber-800">Extended Support</div>
          <div className="text-[26px] font-bold text-amber-600 mt-1">
            {data.extended_support.toLocaleString()}
          </div>
          <div className="text-[11px] text-amber-600 mt-1">Server 2016 / legacy</div>
        </div>

        <div className="bg-white border border-orange-100 rounded-[10px] p-4 shadow-xs border-l-4 border-l-orange-500">
          <div className="text-[12px] font-semibold text-orange-800">End of Life (EOL)</div>
          <div className="text-[26px] font-bold text-orange-600 mt-1">
            {data.end_of_life.toLocaleString()}
          </div>
          <div className="text-[11px] text-orange-600 mt-1">Windows 10 fleet</div>
        </div>

        <div className="bg-white border border-red-100 rounded-[10px] p-4 shadow-xs border-l-4 border-l-red-500">
          <div className="text-[12px] font-semibold text-red-800">End of Support (EOS)</div>
          <div className="text-[26px] font-bold text-red-600 mt-1">
            {data.end_of_support.toLocaleString()}
          </div>
          <div className="text-[11px] text-red-600 font-medium mt-1">Severely exposed to 0-days</div>
        </div>
      </div>

      {/* ─── OS FAMILIES INVENTORY TABLE ─── */}
      <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-5 shadow-xs space-y-3">
        <h2 className="text-[14px] font-bold text-slate-900 tracking-tight">
          Operating System Catalog &amp; Support Lifecycle Matrix
        </h2>
        <p className="text-[12px] text-slate-500">
          Official vendor support end dates and volume distribution across the enterprise
        </p>

        <div className="overflow-x-auto border border-[#e6e8eb] rounded-lg">
          <table className="w-full text-left text-[12px] border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-[#e6e8eb] text-slate-500 font-semibold uppercase text-[11px]">
                <th className="py-2.5 px-3">Operating System</th>
                <th className="py-2.5 px-3">Version / Edition</th>
                <th className="py-2.5 px-3">Fleet Count</th>
                <th className="py-2.5 px-3">Share</th>
                <th className="py-2.5 px-3">Support Lifecycle</th>
                <th className="py-2.5 px-3">EOL / EOS Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e6e8eb]">
              {data.os_families.map((os) => (
                <tr key={`${os.name}-${os.version}`} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-2.5 px-3 font-semibold text-slate-900">{os.name}</td>
                  <td className="py-2.5 px-3 text-slate-600 font-mono text-[11px]">{os.version}</td>
                  <td className="py-2.5 px-3 font-mono font-medium text-slate-800">
                    {os.count.toLocaleString()}
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          style={{ width: `${os.percent}%` }}
                          className="bg-[#181929] h-full rounded-full"
                        />
                      </div>
                      <span className="font-mono text-[11px] text-slate-600">{os.percent}%</span>
                    </div>
                  </td>
                  <td className="py-2.5 px-3">{getSupportBadge(os.support_status)}</td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-slate-700">{os.eol_date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ─── SYSTEM-LEVEL UPGRADE READINESS TABLE ─── */}
      <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search hostname or IP address..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-[13px] bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:border-[#181929] focus:bg-white transition-colors"
            />
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <select
              value={familyFilter}
              onChange={(e) => setFamilyFilter(e.target.value)}
              className="text-[12px] bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-[#181929]"
            >
              <option value="all">All OS Families</option>
              <option value="windows">Windows</option>
              <option value="linux">Linux</option>
              <option value="macos">macOS</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-[12px] bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-[#181929]"
            >
              <option value="all">All Lifecycle States</option>
              <option value="supported">Supported</option>
              <option value="extended">Extended Support</option>
              <option value="end_of_life">End of Life (EOL)</option>
              <option value="end_of_support">End of Support (EOS)</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto border border-[#e6e8eb] rounded-lg">
          <table className="w-full text-left text-[12px] border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-[#e6e8eb] text-slate-500 font-semibold uppercase text-[11px]">
                <th className="py-2.5 px-3">System Hostname</th>
                <th className="py-2.5 px-3">IP Address</th>
                <th className="py-2.5 px-3">Operating System &amp; Build</th>
                <th className="py-2.5 px-3">Lifecycle Phase</th>
                <th className="py-2.5 px-3">End of Support</th>
                <th className="py-2.5 px-3 text-center">Windows 11 Hardware Ready</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e6e8eb]">
              {filteredSystems.map((sys) => (
                <tr key={sys.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-3 font-semibold text-slate-900">{sys.hostname}</td>
                  <td className="py-3 px-3 font-mono text-[11px] text-slate-600">{sys.ip_address}</td>
                  <td className="py-3 px-3">
                    <div className="font-medium text-slate-800">{sys.operating_system}</div>
                    <div className="text-[11px] text-slate-400 font-mono">{sys.os_version}</div>
                  </td>
                  <td className="py-3 px-3">{getSupportBadge(sys.support_status)}</td>
                  <td className="py-3 px-3 font-mono text-[11px] text-slate-600">{sys.eol_date}</td>
                  <td className="py-3 px-3 text-center">
                    {sys.win11_ready === true && (
                      <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold text-[11px]">
                        <CheckCircle2 className="h-4 w-4" /> Ready (TPM 2.0 / SecureBoot)
                      </span>
                    )}
                    {sys.win11_ready === false && (
                      <span className="inline-flex items-center gap-1 text-red-600 font-semibold text-[11px]">
                        <XCircle className="h-4 w-4" /> Not Supported (CPU/TPM)
                      </span>
                    )}
                    {sys.win11_ready === null && (
                      <span className="inline-flex items-center gap-1 text-slate-400 text-[11px]">
                        <HelpCircle className="h-3.5 w-3.5" /> N/A (Linux/Unix)
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
