import { useEffect, useState, Fragment } from 'react';
import { softwareApi } from '../api/client';
import type { SoftwareProduct, SoftwareInstallation } from '../types';
import { Search, Loader2, ChevronDown, ChevronRight, Server, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function SoftwarePage() {
  const [products, setProducts] = useState<SoftwareProduct[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [installations, setInstallations] = useState<Record<string, SoftwareInstallation[]>>({});
  const [loadingInst, setLoadingInst] = useState<string | null>(null);

  const loadSoftware = async () => {
    setLoading(true);
    try {
      const res = await softwareApi.list(search.trim() || undefined);
      setProducts(res);
    } catch (err) {
      console.error('Failed to load software catalog:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSoftware();
  }, []);

  const handleToggleExpand = async (productId: string) => {
    if (expandedId === productId) {
      setExpandedId(null);
      return;
    }
    setExpandedId(productId);
    if (!installations[productId]) {
      setLoadingInst(productId);
      try {
        const instList = await softwareApi.installations(productId);
        setInstallations(prev => ({ ...prev, [productId]: instList }));
      } catch (err) {
        console.error('Failed to load installations:', err);
      } finally {
        setLoadingInst(null);
      }
    }
  };

  return (
    <div className="space-y-0">

      {/* ─── FILTER CONTROL BAR (#f5f6f7 neutral chrome band) ─── */}
      <section className="bg-[#f5f6f7] border-b border-[#e1e4e8] py-4 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#545454]" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && loadSoftware()}
              placeholder="Filter by software title, publisher, or category..."
              className="w-full bg-[#ffffff] border border-[#c2c8cf] rounded-[8px] pl-9 pr-3 py-2 text-[14px] text-[#000000] placeholder-[#8997a5] focus:outline-none focus:border-[#0057d2]"
            />
          </div>
          <div className="text-[13px] text-[#545454]">
            {products.length} software entries cataloged
          </div>
        </div>
      </section>

      {/* ─── DATA TABLE ZONE (#ffffff canvas ground) ─── */}
      <section className="bg-[#ffffff] py-8 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="border border-[#d8dcde] rounded-[8px] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[14px]">
                <thead className="bg-[#f5f6f7] text-[#545454] border-b border-[#d8dcde] text-[13px]">
                  <tr>
                    <th className="py-3 px-4 w-12 text-center"></th>
                    <th className="py-3 px-4 w-[26%] font-semibold">Software Name</th>
                    <th className="py-3 px-4 w-[22%] font-semibold">Normalized Key</th>
                    <th className="py-3 px-4 w-[20%] font-semibold">Publisher</th>
                    <th className="py-3 px-4 w-[16%] font-semibold">Category</th>
                    <th className="py-3 px-6 w-36 min-w-[140px] text-right font-semibold whitespace-nowrap">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e1e4e8]">
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="py-16 text-center text-[#545454]">
                        <Loader2 className="h-6 w-6 animate-spin mx-auto text-[#0057d2] mb-2" />
                        <span>Loading software catalog...</span>
                      </td>
                    </tr>
                  ) : products.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-16 text-center text-[#545454]">
                        No software products found in the catalog.
                      </td>
                    </tr>
                  ) : (
                    products.map(p => {
                      const isExpanded = expandedId === p.id;
                      const instList = installations[p.id] || [];
                      return (
                        <Fragment key={p.id}>
                          <tr
                            onClick={() => handleToggleExpand(p.id)}
                            className={`hover:bg-[#f5f6f7] cursor-pointer transition-colors ${isExpanded ? 'bg-[#ebf8ff]' : ''
                              }`}
                          >
                            <td className="py-3.5 px-4 text-[#545454] text-center">
                              {isExpanded ? <ChevronDown className="h-4 w-4 mx-auto" /> : <ChevronRight className="h-4 w-4 mx-auto" />}
                            </td>
                            <td className="py-3.5 px-4 font-semibold text-[#000000]">
                              {p.name}
                            </td>
                            <td className="py-3.5 px-4 font-mono text-[12px] text-[#475e75]">
                              {p.normalized_name}
                            </td>
                            <td className="py-3.5 px-4 text-[#223548]">
                              {p.publisher || '—'}
                            </td>
                            <td className="py-3.5 px-4 text-[#223548] capitalize">
                              {p.category || 'Utility'}
                            </td>
                            <td className="py-3.5 px-6 text-right whitespace-nowrap">
                              <span className="text-[13px] font-medium text-[#0057d2] hover:underline">
                                {isExpanded ? 'Hide Hosts' : 'View Hosts'}
                              </span>
                            </td>
                          </tr>

                          {isExpanded && (
                            <tr className="bg-[#f5f6f7]">
                              <td colSpan={6} className="p-4 pl-12 border-b border-[#e1e4e8]">
                                <div className="bg-[#ffffff] border border-[#d8dcde] rounded-[6px] p-4">
                                  <div className="font-semibold text-[13px] text-[#000000] mb-3 flex items-center justify-between">
                                    <span>Known Host Deployments</span>
                                    <span className="text-[12px] text-[#545454] font-normal">
                                      {instList.length} endpoints
                                    </span>
                                  </div>

                                  {loadingInst === p.id ? (
                                    <div className="py-4 text-center text-[13px] text-[#545454]">
                                      <Loader2 className="h-4 w-4 animate-spin mx-auto text-[#0057d2]" />
                                    </div>
                                  ) : instList.length === 0 ? (
                                    <div className="text-[13px] text-[#545454]">
                                      No host installations recorded for this software item.
                                    </div>
                                  ) : (
                                    <div className="divide-y divide-[#e1e4e8]">
                                      {instList.map(inst => (
                                        <div key={inst.id} className="py-2 flex items-center justify-between text-[13px]">
                                          <div className="flex items-center gap-2">
                                            <Server className="h-3.5 w-3.5 text-[#0057d2]" />
                                            <Link
                                              to={`/assets/${inst.asset_id}`}
                                              className="font-medium text-[#0057d2] hover:underline"
                                            >
                                              {inst.asset_display_name || inst.asset_id}
                                            </Link>
                                          </div>
                                          <div className="font-mono text-[12px] text-[#475e75]">
                                            Version: {inst.version || 'N/A'}
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
