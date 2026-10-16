import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { assetsApi } from '../api/client';
import type { PaginatedAssets } from '../types';
import {
  Search, Download, Upload, ChevronLeft, ChevronRight, Loader2,
  Server, Monitor, Wifi, Filter
} from 'lucide-react';

const typeIcons: Record<string, any> = {
  server: Server,
  workstation: Monitor,
  network_device: Wifi,
  virtual_machine: Server,
};

const statusColors: Record<string, string> = {
  active: 'bg-[#e8f5e9] text-[#107e3e] border-[#c8e6c9]',
  offline: 'bg-[#ffebee] text-[#ba0517] border-[#ffcdd2]',
  maintenance: 'bg-[#fff8e1] text-[#b78103] border-[#ffe082]',
  decommissioned: 'bg-[#f5f6f7] text-[#545454] border-[#d8dcde]',
};

export default function AssetsPage() {
  const [searchParams] = useSearchParams();
  const urlSearch = searchParams.get('search') || '';
  const [data, setData] = useState<PaginatedAssets | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(15);
  const [search, setSearch] = useState(urlSearch);
  const [assetType, setAssetType] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (urlSearch !== search) {
      setSearch(urlSearch);
      setPage(1);
    }
  }, [urlSearch]);

  const loadAssets = async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = {
        page,
        page_size: pageSize,
      };
      if (search.trim()) params.search = search.trim();
      if (assetType) params.asset_type = assetType;
      if (status) params.status = status;

      const res = await assetsApi.list(params);
      setData(res);
    } catch (err) {
      console.error('Failed to load assets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAssets();
  }, [page, assetType, status]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    loadAssets();
  };

  const handleExportCsv = async () => {
    try {
      const token = localStorage.getItem('atlas_token');
      const res = await fetch(assetsApi.exportCsv(), {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error(`Export failed: ${res.status}`);
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'atlas_inventory_export.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to export CSV:', err);
    }
  };

  return (
    <div className="space-y-0">

      {/* ─── FILTER CONTROL BAR (#f5f6f7 neutral chrome band) ─── */}
      <section className="bg-[#f5f6f7] border-b border-[#e1e4e8] py-4 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-4 items-center justify-between">
          <form onSubmit={handleSearchSubmit} className="flex-1 w-full max-w-lg">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#545454]" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search by hostname, IP address, serial number, model..."
                className="w-full bg-[#ffffff] border border-[#c2c8cf] rounded-[8px] pl-9 pr-24 py-2 text-[14px] text-[#000000] placeholder-[#8997a5] focus:outline-none focus:border-[#0057d2] transition-colors"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1 bg-[#0057d2] hover:bg-[#0040b0] text-white text-[12px] font-medium rounded-[4px] transition-colors"
              >
                Search
              </button>
            </div>
          </form>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="flex items-center gap-2 text-[13px] text-[#475e75]">
              <Filter className="h-4 w-4 text-[#545454]" />
              <span>Filters:</span>
            </div>

            <select
              value={assetType}
              onChange={e => { setAssetType(e.target.value); setPage(1); }}
              className="bg-[#ffffff] border border-[#c2c8cf] rounded-[8px] px-3 py-2 text-[13px] text-[#000000] focus:outline-none focus:border-[#0057d2]"
            >
              <option value="">All Types</option>
              <option value="server">Servers</option>
              <option value="virtual_machine">Virtual Machines</option>
              <option value="network_device">Network Devices</option>
              <option value="workstation">Workstations</option>
            </select>

            <select
              value={status}
              onChange={e => { setStatus(e.target.value); setPage(1); }}
              className="bg-[#ffffff] border border-[#c2c8cf] rounded-[8px] px-3 py-2 text-[13px] text-[#000000] focus:outline-none focus:border-[#0057d2]"
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="offline">Offline</option>
              <option value="maintenance">Maintenance</option>
              <option value="decommissioned">Decommissioned</option>
            </select>
            <Link
              to="/import"
              className="inline-flex items-center gap-2 rounded-[8px] border border-[#c2c8cf] bg-[#ffffff] px-3 py-2 text-[13px] text-[#223548] hover:bg-[#eaecee]"
            >
              <Upload className="h-4 w-4 text-[#181929]" />
              Import CSV
            </Link>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 rounded-[8px] border border-[#c2c8cf] bg-[#ffffff] px-3 py-2 text-[13px] text-[#223548] hover:bg-[#eaecee]"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </button>
          </div>
        </div>
      </section>

      {/* ─── DATA TABLE ZONE (#ffffff canvas ground) ─── */}
      <section className="bg-[#ffffff] py-6 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="border border-[#d8dcde] rounded-[8px] overflow-hidden bg-[#ffffff]">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[14px]">
                <thead className="bg-[#f5f6f7] text-[#545454] border-b border-[#d8dcde] font-medium text-[13px]">
                  <tr>
                    <th className="py-3 px-4">Hostname / Device</th>
                    <th className="py-3 px-4">Primary IP</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Operating System</th>
                    <th className="py-3 px-4">Serial / Identifiers</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Confidence</th>
                    <th className="py-3 px-6 w-32 min-w-[120px] text-right font-semibold whitespace-nowrap">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e1e4e8]">
                  {loading ? (
                    <tr>
                      <td colSpan={8} className="py-16 text-center text-[#545454]">
                        <Loader2 className="h-6 w-6 animate-spin mx-auto text-[#0057d2] mb-2" />
                        <span>Retrieving CMDB inventory records...</span>
                      </td>
                    </tr>
                  ) : !data || data.items.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-16 text-center text-[#545454]">
                        No assets found matching the specified query.
                      </td>
                    </tr>
                  ) : (
                    data.items.map((asset) => {
                      const Icon = typeIcons[asset.asset_type] || Server;
                      const statusClass = statusColors[asset.status] || 'bg-[#f5f6f7] text-[#545454] border-[#d8dcde]';
                      const hostnameDisplay = asset.primary_hostname || asset.display_name;
                      const identifierDisplay = asset.serial_number || asset.identifiers?.[0]?.identifier_value || '—';

                      return (
                        <tr key={asset.id} className="hover:bg-[#f5f6f7] transition-colors">
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <div className="p-2 bg-[#ebf8ff] text-[#0057d2] rounded-[4px] shrink-0">
                                <Icon className="h-4 w-4" />
                              </div>
                              <div>
                                <Link
                                  to={`/assets/${asset.id}`}
                                  className="font-medium text-[#0057d2] hover:underline"
                                >
                                  {hostnameDisplay}
                                </Link>
                                <div className="text-[12px] text-[#475e75]">
                                  {asset.manufacturer || 'Generic'} {asset.model || ''}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-mono text-[13px] text-[#223548]">
                            {asset.primary_ip || '—'}
                          </td>
                          <td className="py-3.5 px-4 text-[13px] text-[#223548] capitalize">
                            {asset.asset_type.replace('_', ' ')}
                          </td>
                          <td className="py-3.5 px-4 text-[13px] text-[#223548]">
                            {asset.operating_system ? (
                              <span>
                                {asset.operating_system} {asset.operating_system_version || ''}
                              </span>
                            ) : (
                              <span className="text-[#8997a5]">—</span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-[12px] font-mono text-[#475e75]">
                            {identifierDisplay}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className={`inline-block px-2.5 py-0.5 rounded-[4px] text-[12px] font-medium border ${statusClass} capitalize`}>
                              {asset.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2">
                              <div className="h-1.5 w-14 bg-[#eaecee] rounded-[2px] overflow-hidden">
                                <div
                                  className="h-full bg-[#0057d2] rounded-[2px]"
                                  style={{ width: `${Math.round(asset.confidence_score * 100)}%` }}
                                />
                              </div>
                              <span className="text-[12px] text-[#475e75] font-mono">
                                {Math.round(asset.confidence_score * 100)}%
                              </span>
                            </div>
                          </td>
                          <td className="py-3.5 px-6 text-right whitespace-nowrap">
                            <Link
                              to={`/assets/${asset.id}`}
                              className="text-[13px] font-medium text-[#0057d2] hover:underline"
                            >
                              Details
                            </Link>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination chrome footer */}
            {data && data.total > 0 && (
              <div className="bg-[#f5f6f7] border-t border-[#d8dcde] px-4 py-3 flex items-center justify-between text-[13px] text-[#545454]">
                <div>
                  Showing <span className="font-semibold text-[#000000]">{(page - 1) * pageSize + 1}</span> to{' '}
                  <span className="font-semibold text-[#000000]">{Math.min(page * pageSize, data.total)}</span> of{' '}
                  <span className="font-semibold text-[#000000]">{data.total}</span> assets
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="p-1.5 bg-[#ffffff] border border-[#c2c8cf] rounded-[4px] text-[#223548] hover:bg-[#eaecee] disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="text-[#223548] font-medium px-2">
                    Page {data.page} of {data.pages}
                  </span>
                  <button
                    onClick={() => setPage(p => Math.min(data.pages, p + 1))}
                    disabled={page >= data.pages}
                    className="p-1.5 bg-[#ffffff] border border-[#c2c8cf] rounded-[4px] text-[#223548] hover:bg-[#eaecee] disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
