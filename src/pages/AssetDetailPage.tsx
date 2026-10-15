import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { assetsApi } from '../api/client';
import type { Asset, AssetChangeEvent, SoftwareInstallation } from '../types';
import {
  ArrowLeft, Loader2, Cpu, Package, History, Info,
  AlertCircle
} from 'lucide-react';

type Tab = 'overview' | 'hardware' | 'software' | 'history';

export default function AssetDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [asset, setAsset] = useState<(Asset & { change_events?: AssetChangeEvent[] }) | null>(null);
  const [software, setSoftware] = useState<SoftwareInstallation[]>([]);
  const [history, setHistory] = useState<AssetChangeEvent[]>([]);
  const [tab, setTab] = useState<Tab>('overview');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const fetchAsset = async () => {
      setLoading(true);
      try {
        const [a, s, h] = await Promise.all([
          assetsApi.get(id),
          assetsApi.software(id),
          assetsApi.history(id),
        ]);
        setAsset(a);
        setSoftware(s);
        setHistory(h);
      } catch (err) {
        console.error('Failed to load asset details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAsset();
  }, [id]);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#0057d2]" />
      </div>
    );
  }

  if (!asset) {
    return (
      <div className="max-w-7xl mx-auto py-16 px-6 text-center">
        <AlertCircle className="h-10 w-10 text-[#ba0517] mx-auto mb-3" />
        <h2 className="text-[20px] font-semibold text-[#000000]">Asset Not Found</h2>
        <p className="text-[14px] text-[#475e75] mt-1 mb-6">The requested configuration item does not exist or has been removed.</p>
        <Link to="/assets" className="sap-button-primary">
          Back to Asset Inventory
        </Link>
      </div>
    );
  }

  const hostnameDisplay = asset.primary_hostname || asset.display_name;

  return (
    <div className="space-y-0">
      {/* ─── HEADER BAND (#ebf8ff highlight band) ─── */}
      <section className="bg-[#ebf8ff] border-b border-[#b9e2fe] py-6 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-2 text-[13px] text-[#545454] mb-3">
            <Link to="/assets" className="hover:text-[#0057d2] flex items-center gap-1">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Asset Inventory</span>
            </Link>
            <span className="text-[#8997a5]">/</span>
            <span className="text-[#000000] font-medium">{hostnameDisplay}</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-[28px] font-semibold text-[#000000] tracking-tight">
                  {hostnameDisplay}
                </h1>
                <span className="bg-[#e8f5e9] text-[#107e3e] text-[12px] font-semibold px-2.5 py-0.5 rounded-[4px] border border-[#c8e6c9] capitalize">
                  {asset.status}
                </span>
                <span className="bg-[#ffffff] text-[#0057d2] text-[12px] font-medium px-2 py-0.5 rounded-[4px] border border-[#b9e2fe] capitalize">
                  {asset.asset_type.replace('_', ' ')}
                </span>
              </div>
              <p className="mt-1 text-[14px] text-[#475e75]">
                {asset.manufacturer || 'Unknown Manufacturer'} {asset.model || ''} • Asset ID: <span className="font-mono text-[12px] text-[#223548]">{asset.id}</span>
              </p>
            </div>

            <div className="flex items-center gap-4 text-[13px] text-[#545454]">
              <div>
                <span className="text-[#8997a5]">First Discovered:</span>{' '}
                <span className="text-[#000000] font-medium">{new Date(asset.created_at).toLocaleDateString()}</span>
              </div>
              <div>
                <span className="text-[#8997a5]">Confidence:</span>{' '}
                <span className="text-[#0057d2] font-semibold">{Math.round(asset.confidence_score * 100)}%</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECONDARY TAB RAIL (#ffffff canvas) ─── */}
      <section className="bg-[#ffffff] border-b border-[#e1e4e8] px-6">
        <div className="max-w-7xl mx-auto flex items-center gap-8 overflow-x-auto">
          {[
            { id: 'overview', label: 'Overview & Identifiers', icon: Info },
            { id: 'hardware', label: 'Hardware Specs', icon: Cpu },
            { id: 'software', label: `Software (${software.length})`, icon: Package },
            { id: 'history', label: `Change History (${history.length})`, icon: History },
          ].map(t => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id as Tab)}
                className={`flex items-center gap-2 py-3.5 text-[14px] font-medium border-b-[3px] -mb-[1px] transition-colors whitespace-nowrap cursor-pointer ${active
                    ? 'text-[#0057d2] border-[#0057d2] font-semibold'
                    : 'text-[#545454] border-transparent hover:text-[#000000]'
                  }`}
              >
                <Icon className="h-4 w-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ─── TAB CONTENT PANE (#ffffff canvas ground) ─── */}
      <section className="bg-[#ffffff] py-8 px-6">
        <div className="max-w-7xl mx-auto">
          {tab === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Core Identifiers Table */}
              <div className="border border-[#d8dcde] rounded-[8px] overflow-hidden">
                <div className="bg-[#f5f6f7] px-5 py-3 border-b border-[#d8dcde] font-semibold text-[14px] text-[#000000]">
                  Core Reconciliation Identifiers
                </div>
                <table className="w-full text-left text-[13px]">
                  <tbody className="divide-y divide-[#e1e4e8]">
                    <tr>
                      <td className="py-3 px-5 text-[#545454] font-medium w-40">Hostname</td>
                      <td className="py-3 px-5 text-[#000000] font-mono">{hostnameDisplay}</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-5 text-[#545454] font-medium">Primary IP</td>
                      <td className="py-3 px-5 text-[#000000] font-mono">{asset.primary_ip || '—'}</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-5 text-[#545454] font-medium">MAC Address</td>
                      <td className="py-3 px-5 text-[#000000] font-mono">{asset.mac_addresses || '—'}</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-5 text-[#545454] font-medium">Serial Number</td>
                      <td className="py-3 px-5 text-[#000000] font-mono">{asset.serial_number || '—'}</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-5 text-[#545454] font-medium">Asset Tag</td>
                      <td className="py-3 px-5 text-[#000000] font-mono">{asset.asset_tag || '—'}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* System Metadata */}
              <div className="border border-[#d8dcde] rounded-[8px] overflow-hidden">
                <div className="bg-[#f5f6f7] px-5 py-3 border-b border-[#d8dcde] font-semibold text-[14px] text-[#000000]">
                  Platform & Environment
                </div>
                <table className="w-full text-left text-[13px]">
                  <tbody className="divide-y divide-[#e1e4e8]">
                    <tr>
                      <td className="py-3 px-5 text-[#545454] font-medium w-40">Operating System</td>
                      <td className="py-3 px-5 text-[#000000]">{asset.operating_system || '—'}</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-5 text-[#545454] font-medium">OS Version</td>
                      <td className="py-3 px-5 text-[#000000]">{asset.operating_system_version || '—'}</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-5 text-[#545454] font-medium">Environment</td>
                      <td className="py-3 px-5 text-[#000000] capitalize">{asset.environment || 'Production'}</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-5 text-[#545454] font-medium">Lifecycle Status</td>
                      <td className="py-3 px-5 text-[#000000] capitalize">{asset.status}</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-5 text-[#545454] font-medium">Last Discovered</td>
                      <td className="py-3 px-5 text-[#000000]">{new Date(asset.updated_at).toLocaleString()}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'hardware' && (
            <div className="border border-[#d8dcde] rounded-[8px] overflow-hidden max-w-3xl">
              <div className="bg-[#f5f6f7] px-5 py-3 border-b border-[#d8dcde] font-semibold text-[14px] text-[#000000]">
                Hardware Telemetry Specifications
              </div>
              <table className="w-full text-left text-[13px]">
                <tbody className="divide-y divide-[#e1e4e8]">
                  <tr>
                    <td className="py-3 px-5 text-[#545454] font-medium w-48">Processor (CPU)</td>
                    <td className="py-3 px-5 text-[#000000]">{asset.cpu_info || 'Standard x86_64 Processor'}</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-5 text-[#545454] font-medium">Total RAM Memory</td>
                    <td className="py-3 px-5 text-[#000000] font-mono">{asset.memory_gb ? `${asset.memory_gb} GB` : '—'}</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-5 text-[#545454] font-medium">Primary Storage</td>
                    <td className="py-3 px-5 text-[#000000] font-mono">{asset.storage_gb ? `${asset.storage_gb} GB` : '—'}</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-5 text-[#545454] font-medium">Hardware Architecture</td>
                    <td className="py-3 px-5 text-[#000000]">{asset.architecture || 'x86_64'}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {tab === 'software' && (
            <div className="border border-[#d8dcde] rounded-[8px] overflow-hidden">
              <div className="bg-[#f5f6f7] px-5 py-3 border-b border-[#d8dcde] font-semibold text-[14px] text-[#000000] flex justify-between items-center">
                <span>Installed Software Packages</span>
                <span className="text-[12px] text-[#475e75] font-normal">{software.length} packages recorded</span>
              </div>
              <table className="w-full text-left text-[14px]">
                <thead className="bg-[#f5f6f7] text-[#545454] border-b border-[#d8dcde] text-[13px]">
                  <tr>
                    <th className="py-3 px-4">Software Name</th>
                    <th className="py-3 px-4">Version</th>
                    <th className="py-3 px-4">Publisher</th>
                    <th className="py-3 px-4">Discovered Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e1e4e8]">
                  {software.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-[#545454]">
                        No software products enumerated for this asset.
                      </td>
                    </tr>
                  ) : (
                    software.map((sw) => (
                      <tr key={sw.id} className="hover:bg-[#f5f6f7]">
                        <td className="py-3 px-4 font-medium text-[#000000]">
                          {sw.product_name || 'Application Package'}
                        </td>
                        <td className="py-3 px-4 font-mono text-[13px] text-[#223548]">
                          {sw.version || '—'}
                        </td>
                        <td className="py-3 px-4 text-[#475e75]">
                          {sw.publisher || '—'}
                        </td>
                        <td className="py-3 px-4 text-[12px] text-[#545454]">
                          {new Date(sw.last_seen_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'history' && (
            <div className="border border-[#d8dcde] rounded-[8px] overflow-hidden">
              <div className="bg-[#f5f6f7] px-5 py-3 border-b border-[#d8dcde] font-semibold text-[14px] text-[#000000]">
                Reconciliation & Audit Delta Log
              </div>
              <table className="w-full text-left text-[14px]">
                <thead className="bg-[#f5f6f7] text-[#545454] border-b border-[#d8dcde] text-[13px]">
                  <tr>
                    <th className="py-3 px-4">Timestamp</th>
                    <th className="py-3 px-4">Field Changed</th>
                    <th className="py-3 px-4">Old Value</th>
                    <th className="py-3 px-4">New Value</th>
                    <th className="py-3 px-4">Change Source</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e1e4e8]">
                  {history.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-[#545454]">
                        No modification events recorded. Asset is in baseline state.
                      </td>
                    </tr>
                  ) : (
                    history.map((ev) => (
                      <tr key={ev.id} className="hover:bg-[#f5f6f7]">
                        <td className="py-3 px-4 text-[12px] text-[#545454] font-mono">
                          {new Date(ev.created_at).toLocaleString()}
                        </td>
                        <td className="py-3 px-4 font-medium text-[#000000]">
                          {ev.field_name}
                        </td>
                        <td className="py-3 px-4 font-mono text-[12px] text-[#ba0517]">
                          {ev.old_value !== null ? String(ev.old_value) : <span className="text-[#8997a5]">None</span>}
                        </td>
                        <td className="py-3 px-4 font-mono text-[12px] text-[#107e3e]">
                          {ev.new_value !== null ? String(ev.new_value) : <span className="text-[#8997a5]">None</span>}
                        </td>
                        <td className="py-3 px-4 text-[13px] text-[#475e75]">
                          {ev.change_source}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
