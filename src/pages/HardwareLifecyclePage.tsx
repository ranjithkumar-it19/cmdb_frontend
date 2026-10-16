import { useEffect, useState } from 'react';
import {
  Server,
  ShieldAlert,
  ShieldCheck,
  Clock,
  Search,
  Download,
  Loader2,
  AlertTriangle,
  HardDrive,
  Laptop,
  Wifi,
} from 'lucide-react';
import { riskInsightsApi } from '../api/client';
import type { HardwareLifecycleResponse, HardwareWarrantyItem } from '../types';

export default function HardwareLifecyclePage() {
  const [data, setData] = useState<HardwareLifecycleResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [vendorFilter, setVendorFilter] = useState<string>('all');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await riskInsightsApi.hardwareLifecycle();
        setData(res);
      } catch (err) {
        console.error('Failed to load hardware lifecycle data:', err);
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
        'Asset Name,Type,Manufacturer,Model,Serial Number,Warranty Expiration,Status,Support Tier,Est Cost,Location',
        ...filteredItems.map(
          (item) =>
            `"${item.asset_name}","${item.asset_type}","${item.manufacturer}","${item.model}","${item.serial_number}","${item.warranty_expiration}","${item.warranty_status}","${item.support_tier}","$${item.estimated_replacement_cost}","${item.location || ''}"`
        ),
      ].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `atlas_hardware_lifecycle_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredItems = (data?.hardware_items || []).filter((item: HardwareWarrantyItem) => {
    const matchesSearch =
      item.asset_name.toLowerCase().includes(search.toLowerCase()) ||
      item.serial_number.toLowerCase().includes(search.toLowerCase()) ||
      item.model.toLowerCase().includes(search.toLowerCase()) ||
      item.manufacturer.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || item.warranty_status === statusFilter;
    const matchesVendor = vendorFilter === 'all' || item.manufacturer.toLowerCase().includes(vendorFilter.toLowerCase());
    return matchesSearch && matchesStatus && matchesVendor;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <ShieldCheck className="h-3 w-3" /> Active Warranty
          </span>
        );
      case 'expiring_30d':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-red-50 text-red-700 border border-red-200 animate-pulse">
            <AlertTriangle className="h-3 w-3" /> Expiring &lt; 30 Days
          </span>
        );
      case 'expiring_90d':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="h-3 w-3" /> Expiring &lt; 90 Days
          </span>
        );
      case 'expired':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-300">
            <ShieldAlert className="h-3 w-3 text-red-500" /> Expired (Out of Support)
          </span>
        );
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'server':
        return <Server className="h-4 w-4 text-purple-600" />;
      case 'workstation':
        return <Laptop className="h-4 w-4 text-blue-600" />;
      case 'network switch':
      case 'firewall':
        return <Wifi className="h-4 w-4 text-emerald-600" />;
      default:
        return <HardDrive className="h-4 w-4 text-slate-600" />;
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
        Failed to load Hardware Lifecycle telemetry.
      </div>
    );
  }

  return (
    <div className="p-6 max-w-[1440px] mx-auto space-y-6 font-sans">
      {/* ─── PAGE HEADER ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#181929]/10 border border-[#181929]/20 flex items-center justify-center text-[#181929] shrink-0">
            <Server className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
                Hardware Lifecycle &amp; Warranty
              </h1>
              <span className="bg-[#181929]/10 text-[#181929] text-[11px] font-semibold px-2 py-0.5 rounded-md">
                Atlas Intelligence
              </span>
            </div>
            <p className="text-[12px] text-slate-500">
              Vendor warranty tracking, hardware expiration forecasting, and replacement budgeting
            </p>
          </div>
        </div>

        <button
          onClick={handleExport}
          className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold text-slate-700 bg-white border border-[#e6e8eb] hover:bg-slate-50 rounded-md transition-colors cursor-pointer shadow-xs self-start sm:self-auto"
        >
          <Download className="h-3.5 w-3.5 text-slate-500" />
          Export Warranty Report
        </button>
      </div>

      {/* ─── TOP KPI METRICS ROW ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total Assets */}
        <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-4 shadow-xs">
          <div className="text-[12px] font-semibold text-slate-500">Tracked Hardware</div>
          <div className="text-[26px] font-bold text-slate-900 mt-1">
            {data.total_tracked_assets.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Across all global sites</div>
        </div>

        {/* Active Warranty */}
        <div className="bg-white border border-emerald-100 rounded-[10px] p-4 shadow-xs border-l-4 border-l-emerald-500">
          <div className="text-[12px] font-semibold text-emerald-800">Active Warranty</div>
          <div className="text-[26px] font-bold text-emerald-700 mt-1">
            {data.active_warranty.toLocaleString()}
          </div>
          <div className="text-[11px] text-emerald-600 mt-1">
            {((data.active_warranty / data.total_tracked_assets) * 100).toFixed(1)}% fleet covered
          </div>
        </div>

        {/* Expiring < 30 Days */}
        <div className="bg-white border border-red-100 rounded-[10px] p-4 shadow-xs border-l-4 border-l-red-500">
          <div className="text-[12px] font-semibold text-red-800">Expiring &lt; 30 Days</div>
          <div className="text-[26px] font-bold text-red-600 mt-1">
            {data.expiring_soon_30d.toLocaleString()}
          </div>
          <div className="text-[11px] text-red-500 font-medium mt-1">Action required immediately</div>
        </div>

        {/* Expiring < 90 Days */}
        <div className="bg-white border border-amber-100 rounded-[10px] p-4 shadow-xs border-l-4 border-l-amber-500">
          <div className="text-[12px] font-semibold text-amber-800">Expiring &lt; 90 Days</div>
          <div className="text-[26px] font-bold text-amber-600 mt-1">
            {data.expiring_soon_90d.toLocaleString()}
          </div>
          <div className="text-[11px] text-amber-600 mt-1">Q2 contract renewals</div>
        </div>

        {/* Total Budget Needed */}
        <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-4 shadow-xs border-l-4 border-l-purple-500">
          <div className="text-[12px] font-semibold text-purple-800">Est. Replacement Budget</div>
          <div className="text-[26px] font-bold text-purple-700 mt-1">
            ${(data.total_replacement_budget / 1000000).toFixed(1)}M
          </div>
          <div className="text-[11px] text-purple-600 mt-1">For expired &amp; EOL units</div>
        </div>
      </div>

      {/* ─── VISUAL BREAKDOWN CHARTS ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Hardware Category Warranty Distribution */}
        <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-5 shadow-xs">
          <h2 className="text-[14px] font-bold text-slate-900 tracking-tight mb-1">
            Warranty Status by Hardware Asset Class
          </h2>
          <p className="text-[12px] text-slate-500 mb-4">
            Proportion of active vs. expiring and out-of-support infrastructure
          </p>

          <div className="space-y-4">
            {Object.entries(data.warranty_by_type).map(([category, stats]) => {
              const total = stats.active + stats.expiring_30d + stats.expiring_90d + stats.expired;
              const activePct = (stats.active / total) * 100;
              const exp90Pct = (stats.expiring_90d / total) * 100;
              const exp30Pct = (stats.expiring_30d / total) * 100;
              const expiredPct = (stats.expired / total) * 100;

              return (
                <div key={category} className="space-y-1.5">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-semibold text-slate-800">{category}</span>
                    <span className="text-slate-500 font-mono">
                      {total.toLocaleString()} total • {stats.expired.toLocaleString()} expired
                    </span>
                  </div>
                  {/* Multi-segment Progress Bar */}
                  <div className="h-3 w-full bg-slate-100 rounded-full flex overflow-hidden">
                    <div
                      style={{ width: `${activePct}%` }}
                      className="bg-emerald-500 h-full"
                      title={`Active: ${stats.active.toLocaleString()} (${activePct.toFixed(1)}%)`}
                    />
                    <div
                      style={{ width: `${exp90Pct}%` }}
                      className="bg-amber-400 h-full"
                      title={`Expiring 90d: ${stats.expiring_90d.toLocaleString()} (${exp90Pct.toFixed(1)}%)`}
                    />
                    <div
                      style={{ width: `${exp30Pct}%` }}
                      className="bg-red-400 h-full"
                      title={`Expiring 30d: ${stats.expiring_30d.toLocaleString()} (${exp30Pct.toFixed(1)}%)`}
                    />
                    <div
                      style={{ width: `${expiredPct}%` }}
                      className="bg-slate-400 h-full"
                      title={`Expired: ${stats.expired.toLocaleString()} (${expiredPct.toFixed(1)}%)`}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-4 mt-6 pt-4 border-t border-slate-100 text-[11px] text-slate-600">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Active
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Expiring &lt; 90d
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-400" /> Expiring &lt; 30d
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-400" /> Expired (Out of Support)
            </span>
          </div>
        </div>

        {/* Vendor Breakdown */}
        <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-5 shadow-xs">
          <h2 className="text-[14px] font-bold text-slate-900 tracking-tight mb-1">
            OEM Vendor Distribution
          </h2>
          <p className="text-[12px] text-slate-500 mb-4">
            Manufacturer distribution across servers, endpoints, and networking
          </p>

          <div className="space-y-3">
            {Object.entries(data.vendor_distribution).map(([vendor, count]) => {
              const pct = (count / data.total_tracked_assets) * 100;
              return (
                <div key={vendor} className="space-y-1">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-medium text-slate-800">{vendor}</span>
                    <span className="font-mono text-slate-600 font-semibold">
                      {count.toLocaleString()} ({pct.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${pct}%` }}
                      className="bg-[#181929] h-full rounded-full transition-all duration-300"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ─── WARRANTY INVENTORY GRID ─── */}
      <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search asset, serial #, or model..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-[13px] bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:border-[#181929] focus:bg-white transition-colors"
            />
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            {/* Warranty Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-[12px] bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-[#181929]"
            >
              <option value="all">All Warranty Statuses</option>
              <option value="active">Active Warranty</option>
              <option value="expiring_30d">Expiring &lt; 30 Days</option>
              <option value="expiring_90d">Expiring &lt; 90 Days</option>
              <option value="expired">Expired</option>
            </select>

            {/* Vendor Filter */}
            <select
              value={vendorFilter}
              onChange={(e) => setVendorFilter(e.target.value)}
              className="text-[12px] bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-[#181929]"
            >
              <option value="all">All Vendors</option>
              <option value="dell">Dell</option>
              <option value="hpe">HPE</option>
              <option value="cisco">Cisco</option>
              <option value="lenovo">Lenovo</option>
              <option value="apple">Apple</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto border border-[#e6e8eb] rounded-lg">
          <table className="w-full text-left text-[12px] border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-[#e6e8eb] text-slate-500 font-semibold uppercase text-[11px]">
                <th className="py-2.5 px-3">Asset</th>
                <th className="py-2.5 px-3">Manufacturer &amp; Model</th>
                <th className="py-2.5 px-3">Serial Number</th>
                <th className="py-2.5 px-3">Warranty Expiration</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Support Tier</th>
                <th className="py-2.5 px-3 text-right">Est. Replacement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e6e8eb]">
              {filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2">
                      {getTypeIcon(item.asset_type)}
                      <div>
                        <span className="font-semibold text-slate-900 block">
                          {item.asset_name}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {item.location || item.asset_type}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-medium text-slate-800">{item.manufacturer}</div>
                    <div className="text-[11px] text-slate-500">{item.model}</div>
                  </td>
                  <td className="py-3 px-3 font-mono text-[11px] text-slate-600">
                    {item.serial_number}
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-medium text-slate-800">{item.warranty_expiration}</div>
                    {item.purchase_date && (
                      <div className="text-[11px] text-slate-400">
                        Purchased: {item.purchase_date}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-3">{getStatusBadge(item.warranty_status)}</td>
                  <td className="py-3 px-3 text-slate-600 text-[11px]">{item.support_tier}</td>
                  <td className="py-3 px-3 text-right font-mono font-semibold text-slate-900">
                    ${item.estimated_replacement_cost.toLocaleString()}
                  </td>
                </tr>
              ))}
              {filteredItems.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No hardware assets matching current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
