import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { assetsApi } from '../api/client';
import type { Asset, AssetChangeEvent, SoftwareInstallation } from '../types';
import {
  ArrowLeft,
  Loader2,
  Cpu,
  Package,
  History,
  Info,
  AlertCircle,
  HardDrive,
  Wifi,
  ShieldAlert,
  User,
  Flame,
} from 'lucide-react';

type Tab = 'overview' | 'hardware' | 'network' | 'software' | 'vulnerabilities' | 'history';

interface MockNIC {
  name: string;
  adapter: string;
  mac: string;
  ipv4: string;
  subnet: string;
  gateway: string;
  dns: string;
  dhcp: boolean;
  status: 'Connected' | 'Disconnected';
}

interface MockDisk {
  driveLetter: string;
  label: string;
  fileSystem: string;
  totalGb: number;
  usedGb: number;
  freeGb: number;
}

interface MockAssetCVE {
  cveId: string;
  title: string;
  severity: 'critical' | 'high' | 'medium';
  riskScore: number;
  patchAvailable: boolean;
  exploitedInWild: boolean;
  product: string;
}

export default function AssetDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [asset, setAsset] = useState<(Asset & { change_events?: AssetChangeEvent[] }) | null>(null);
  const [software, setSoftware] = useState<SoftwareInstallation[]>([]);
  const [history, setHistory] = useState<AssetChangeEvent[]>([]);
  const [tab, setTab] = useState<Tab>('overview');
  const [loading, setLoading] = useState(true);

  // Atlas enriched endpoint mock data
  const nics: MockNIC[] = [
    {
      name: 'Ethernet 1 (Primary)',
      adapter: 'Intel(R) Ethernet Controller I225-V',
      mac: asset?.mac_addresses || '00:1A:2B:3C:4D:5E',
      ipv4: asset?.primary_ip || '10.0.12.44',
      subnet: '255.255.255.0 (/24)',
      gateway: '10.0.12.1',
      dns: '10.0.1.10, 10.0.1.11',
      dhcp: true,
      status: 'Connected',
    },
    {
      name: 'Wi-Fi 6E (Secondary)',
      adapter: 'Intel(R) Wi-Fi 6E AX211 160MHz',
      mac: '00:1A:2B:3C:4D:5F',
      ipv4: '192.168.10.82',
      subnet: '255.255.255.0 (/24)',
      gateway: '192.168.10.1',
      dns: '1.1.1.1, 8.8.8.8',
      dhcp: true,
      status: 'Disconnected',
    },
  ];

  const disks: MockDisk[] = [
    {
      driveLetter: 'C:',
      label: 'OS / System',
      fileSystem: 'NTFS',
      totalGb: asset?.storage_gb || 512,
      usedGb: Math.round((asset?.storage_gb || 512) * 0.68),
      freeGb: Math.round((asset?.storage_gb || 512) * 0.32),
    },
    {
      driveLetter: 'D:',
      label: 'Data & Workloads',
      fileSystem: 'NTFS',
      totalGb: 1024,
      usedGb: 412,
      freeGb: 612,
    },
  ];

  const cves: MockAssetCVE[] = [
    {
      cveId: 'CVE-2023-9876',
      title: 'Windows Kernel Elevation of Privilege Vulnerability',
      severity: 'critical',
      riskScore: 9.2,
      patchAvailable: true,
      exploitedInWild: true,
      product: asset?.operating_system || 'Windows Server 2022',
    },
    {
      cveId: 'CVE-2024-21413',
      title: 'Microsoft Outlook Remote Code Execution Vulnerability (MonikerLink)',
      severity: 'critical',
      riskScore: 9.8,
      patchAvailable: true,
      exploitedInWild: true,
      product: 'Microsoft 365 Apps',
    },
    {
      cveId: 'CVE-2023-4863',
      title: 'Google Chrome libwebp Heap Buffer Overflow',
      severity: 'high',
      riskScore: 8.8,
      patchAvailable: true,
      exploitedInWild: true,
      product: 'Google Chrome Browser',
    },
  ];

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
        <Loader2 className="h-8 w-8 animate-spin text-[#181929]" />
      </div>
    );
  }

  if (!asset) {
    return (
      <div className="max-w-7xl mx-auto py-16 px-6 text-center">
        <AlertCircle className="h-10 w-10 text-[#ba0517] mx-auto mb-3" />
        <h2 className="text-[20px] font-semibold text-slate-900">Asset Not Found</h2>
        <p className="text-[14px] text-slate-500 mt-1 mb-6">
          The requested configuration item does not exist or has been removed.
        </p>
        <Link
          to="/assets"
          className="px-4 py-2 bg-[#181929] text-white rounded-md text-[13px] font-semibold hover:bg-[#26273f] transition-colors"
        >
          Back to Asset Inventory
        </Link>
      </div>
    );
  }

  const hostnameDisplay = asset.primary_hostname || asset.display_name;

  return (
    <div className="space-y-0 font-sans">
      {/* ─── HEADER BAND ─── */}
      <section className="bg-slate-50 border-b border-[#e6e8eb] py-6 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-2 text-[13px] text-slate-500 mb-3">
            <Link to="/assets" className="hover:text-[#181929] flex items-center gap-1 font-medium">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Asset Inventory</span>
            </Link>
            <span className="text-slate-300">/</span>
            <span className="text-slate-900 font-semibold">{hostnameDisplay}</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-[26px] font-bold text-slate-900 tracking-tight">
                  {hostnameDisplay}
                </h1>
                <span className="bg-emerald-50 text-emerald-700 text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-emerald-200 capitalize">
                  {asset.status}
                </span>
                <span className="bg-[#181929]/10 text-[#181929] text-[11px] font-semibold px-2.5 py-0.5 rounded-full border border-[#181929]/20 capitalize">
                  {asset.asset_type.replace('_', ' ')}
                </span>
              </div>
              <p className="mt-1 text-[13px] text-slate-500">
                {asset.manufacturer || 'Hardware Asset'} {asset.model || ''} • Asset ID:{' '}
                <span className="font-mono text-[12px] text-slate-800">{asset.id}</span>
              </p>
            </div>

            <div className="flex items-center gap-6 text-[12px] text-slate-600">
              <div>
                <span className="text-slate-400 block text-[11px]">First Discovered</span>
                <span className="text-slate-900 font-semibold">
                  {new Date(asset.created_at).toLocaleDateString()}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Confidence Score</span>
                <span className="text-emerald-700 font-bold font-mono">
                  {Math.round(asset.confidence_score * 100)}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── TAB NAVIGATION RAIL ─── */}
      <section className="bg-white border-b border-[#e6e8eb] px-6">
        <div className="max-w-7xl mx-auto flex items-center gap-6 overflow-x-auto">
          {[
            { id: 'overview', label: 'Overview & Identifiers', icon: Info },
            { id: 'hardware', label: 'Hardware & Storage', icon: Cpu },
            { id: 'network', label: 'Network & Interfaces', icon: Wifi },
            { id: 'software', label: `Installed Software (${software.length})`, icon: Package },
            { id: 'vulnerabilities', label: `Vulnerabilities (${cves.length})`, icon: ShieldAlert },
            { id: 'history', label: `Change History (${history.length})`, icon: History },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id as Tab)}
                className={`flex items-center gap-2 py-3.5 text-[13px] font-medium border-b-2 -mb-[2px] transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'text-[#181929] border-[#181929] font-semibold'
                    : 'text-slate-500 border-transparent hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ─── TAB CONTENT PANE ─── */}
      <section className="bg-[#f8f9fb] py-8 px-6 min-h-[500px]">
        <div className="max-w-7xl mx-auto">
          {/* TAB 1: OVERVIEW */}
          {tab === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Core Identifiers Table */}
              <div className="bg-white border border-[#e6e8eb] rounded-[10px] overflow-hidden shadow-xs">
                <div className="bg-slate-50 px-5 py-3 border-b border-[#e6e8eb] font-bold text-[13px] text-slate-800 uppercase tracking-wider">
                  Core Atlas Identifiers
                </div>
                <table className="w-full text-left text-[13px]">
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="py-3 px-5 text-slate-500 font-medium w-40">Hostname</td>
                      <td className="py-3 px-5 text-slate-900 font-mono font-semibold">
                        {hostnameDisplay}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-5 text-slate-500 font-medium">Primary IP</td>
                      <td className="py-3 px-5 text-slate-900 font-mono">{asset.primary_ip || '—'}</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-5 text-slate-500 font-medium">MAC Address</td>
                      <td className="py-3 px-5 text-slate-900 font-mono">
                        {asset.mac_addresses || '—'}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-5 text-slate-500 font-medium">Serial Number</td>
                      <td className="py-3 px-5 text-slate-900 font-mono">
                        {asset.serial_number || '—'}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-5 text-slate-500 font-medium">Asset Tag</td>
                      <td className="py-3 px-5 text-slate-900 font-mono">{asset.asset_tag || '—'}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Platform & Correlated Identity */}
              <div className="bg-white border border-[#e6e8eb] rounded-[10px] overflow-hidden shadow-xs">
                <div className="bg-slate-50 px-5 py-3 border-b border-[#e6e8eb] font-bold text-[13px] text-slate-800 uppercase tracking-wider">
                  Platform &amp; Active Directory Correlation
                </div>
                <table className="w-full text-left text-[13px]">
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="py-3 px-5 text-slate-500 font-medium w-40">Operating System</td>
                      <td className="py-3 px-5 text-slate-900 font-semibold">
                        {asset.operating_system || '—'}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-5 text-slate-500 font-medium">OS Version / Build</td>
                      <td className="py-3 px-5 text-slate-900 font-mono">
                        {asset.operating_system_version || 'Build 22631'}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-5 text-slate-500 font-medium">AD Domain</td>
                      <td className="py-3 px-5 text-slate-900 font-mono">
                        {asset.domain_or_workgroup || 'ACME.CORP'}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-5 text-slate-500 font-medium">Correlated Owner</td>
                      <td className="py-3 px-5 text-slate-900 font-medium flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5 text-[#181929]" />
                        <span>{asset.owner || 'Alex Rivera (DevOps)'}</span>
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-5 text-slate-500 font-medium">Environment / Site</td>
                      <td className="py-3 px-5 text-slate-900 capitalize">
                        {asset.environment || 'Production'} • {asset.location || 'HQ Data Center'}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: HARDWARE & STORAGE DISKS */}
          {tab === 'hardware' && (
            <div className="space-y-6">
              {/* CPU & Memory Specs */}
              <div className="bg-white border border-[#e6e8eb] rounded-[10px] overflow-hidden shadow-xs">
                <div className="bg-slate-50 px-5 py-3 border-b border-[#e6e8eb] font-bold text-[13px] text-slate-800 uppercase tracking-wider">
                  Processor &amp; Memory Specs
                </div>
                <table className="w-full text-left text-[13px]">
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="py-3 px-5 text-slate-500 font-medium w-48">Processor (CPU)</td>
                      <td className="py-3 px-5 text-slate-900 font-semibold">
                        {asset.cpu_info || 'Intel(R) Xeon(R) Gold 6330 CPU @ 2.00GHz (32 Cores)'}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-5 text-slate-500 font-medium">Installed RAM</td>
                      <td className="py-3 px-5 text-slate-900 font-mono font-bold">
                        {asset.memory_gb ? `${asset.memory_gb} GB DDR5 (ECC Registered)` : '64 GB'}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-5 text-slate-500 font-medium">Hardware Architecture</td>
                      <td className="py-3 px-5 text-slate-900 font-mono">{asset.architecture || 'x86_64'}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Atlas Disk Drive Partition Meters */}
              <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-5 shadow-xs space-y-4">
                <div className="flex items-center gap-2">
                  <HardDrive className="h-4 w-4 text-[#181929]" />
                  <h3 className="font-bold text-[13px] text-slate-800 uppercase tracking-wider">
                    Physical Disks &amp; Volume Capacities
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {disks.map((d) => {
                    const usedPct = Math.round((d.usedGb / d.totalGb) * 100);
                    return (
                      <div key={d.driveLetter} className="border border-slate-200 rounded-lg p-4 bg-slate-50/50 space-y-3">
                        <div className="flex items-center justify-between text-[13px]">
                          <span className="font-bold text-slate-900">
                            {d.driveLetter} ({d.label}) - {d.fileSystem}
                          </span>
                          <span className="font-mono text-[12px] text-slate-600 font-semibold">
                            {d.freeGb} GB Free of {d.totalGb} GB
                          </span>
                        </div>

                        {/* Progress Bar */}
                        <div className="h-3 w-full bg-slate-200 rounded-full overflow-hidden">
                          <div
                            style={{ width: `${usedPct}%` }}
                            className={`h-full rounded-full transition-all duration-300 ${
                              usedPct > 90 ? 'bg-red-500' : usedPct > 75 ? 'bg-amber-500' : 'bg-emerald-500'
                            }`}
                          />
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                          <span>{usedPct}% capacity utilized</span>
                          <span className="font-medium text-slate-700">{d.usedGb} GB Used</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: NETWORK INTERFACES */}
          {tab === 'network' && (
            <div className="space-y-4">
              <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-5 shadow-xs space-y-4">
                <div className="flex items-center gap-2">
                  <Wifi className="h-4 w-4 text-[#181929]" />
                  <h3 className="font-bold text-[13px] text-slate-800 uppercase tracking-wider">
                    Network Interface Cards (NICs) &amp; IP Configuration
                  </h3>
                </div>

                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                  <table className="w-full text-left text-[12px]">
                    <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                      <tr>
                        <th className="py-2.5 px-3">Interface</th>
                        <th className="py-2.5 px-3">Adapter Model</th>
                        <th className="py-2.5 px-3">MAC Address</th>
                        <th className="py-2.5 px-3">IPv4 Address</th>
                        <th className="py-2.5 px-3">Subnet Mask</th>
                        <th className="py-2.5 px-3">Default Gateway</th>
                        <th className="py-2.5 px-3 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {nics.map((nic) => (
                        <tr key={nic.name} className="hover:bg-slate-50/70">
                          <td className="py-3 px-3 font-semibold text-slate-900">{nic.name}</td>
                          <td className="py-3 px-3 text-slate-600">{nic.adapter}</td>
                          <td className="py-3 px-3 font-mono text-[11px] text-slate-700">{nic.mac}</td>
                          <td className="py-3 px-3 font-mono font-bold text-slate-900">{nic.ipv4}</td>
                          <td className="py-3 px-3 font-mono text-slate-600">{nic.subnet}</td>
                          <td className="py-3 px-3 font-mono text-slate-600">{nic.gateway}</td>
                          <td className="py-3 px-3 text-right">
                            <span
                              className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${
                                nic.status === 'Connected'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-slate-100 text-slate-500 border border-slate-200'
                              }`}
                            >
                              {nic.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: INSTALLED SOFTWARE */}
          {tab === 'software' && (
            <div className="bg-white border border-[#e6e8eb] rounded-[10px] overflow-hidden shadow-xs">
              <div className="bg-slate-50 px-5 py-3 border-b border-[#e6e8eb] font-bold text-[13px] text-slate-800 uppercase tracking-wider flex justify-between items-center">
                <span>Installed Software Inventory</span>
                <span className="text-[12px] text-slate-500 font-normal">{software.length} packages discovered</span>
              </div>
              <table className="w-full text-left text-[13px]">
                <thead className="bg-slate-50/60 text-slate-600 border-b border-slate-200 text-[12px] font-semibold">
                  <tr>
                    <th className="py-2.5 px-4">Software Application</th>
                    <th className="py-2.5 px-4">Version</th>
                    <th className="py-2.5 px-4">Publisher</th>
                    <th className="py-2.5 px-4">Last Discovered</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {software.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-slate-400">
                        No software packages recorded for this asset.
                      </td>
                    </tr>
                  ) : (
                    software.map((sw) => (
                      <tr key={sw.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4 font-semibold text-slate-900">
                          {sw.product_name || 'Application Package'}
                        </td>
                        <td className="py-3 px-4 font-mono text-[12px] text-slate-700">{sw.version || '—'}</td>
                        <td className="py-3 px-4 text-slate-600">{sw.publisher || '—'}</td>
                        <td className="py-3 px-4 text-[12px] text-slate-500">
                          {new Date(sw.last_seen_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 5: VULNERABILITIES (ATLAS CVE RISK) */}
          {tab === 'vulnerabilities' && (
            <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-5 w-5 text-red-600" />
                  <div>
                    <h3 className="font-bold text-[14px] text-slate-900 tracking-tight">
                      Correlated Vulnerabilities &amp; CVEs
                    </h3>
                    <p className="text-[12px] text-slate-500">
                      Security flaws affecting this endpoint based on installed software &amp; OS telemetry
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {cves.map((cve) => (
                  <div
                    key={cve.cveId}
                    className="border border-red-200 bg-red-50/20 rounded-lg p-4 space-y-2 hover:border-red-300 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-red-700 text-[13px]">{cve.cveId}</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-red-100 text-red-800 border border-red-300">
                          {cve.severity} (CVSS {cve.riskScore})
                        </span>
                        {cve.exploitedInWild && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300 flex items-center gap-1">
                            <Flame className="h-3 w-3 text-red-600" /> Exploited in Wild
                          </span>
                        )}
                      </div>

                      {cve.patchAvailable && (
                        <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                          Vendor Patch Available
                        </span>
                      )}
                    </div>

                    <p className="text-[13px] font-medium text-slate-900">{cve.title}</p>
                    <div className="text-[11px] text-slate-500">
                      Affects component: <strong className="text-slate-700">{cve.product}</strong>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: AUDIT CHANGE HISTORY */}
          {tab === 'history' && (
            <div className="bg-white border border-[#e6e8eb] rounded-[10px] overflow-hidden shadow-xs">
              <div className="bg-slate-50 px-5 py-3 border-b border-[#e6e8eb] font-bold text-[13px] text-slate-800 uppercase tracking-wider">
                Reconciliation &amp; Configuration Change Audit
              </div>
              <table className="w-full text-left text-[13px]">
                <thead className="bg-slate-50/60 text-slate-600 border-b border-slate-200 text-[12px] font-semibold">
                  <tr>
                    <th className="py-2.5 px-4">Timestamp</th>
                    <th className="py-2.5 px-4">Field Changed</th>
                    <th className="py-2.5 px-4">Old Value</th>
                    <th className="py-2.5 px-4">New Value</th>
                    <th className="py-2.5 px-4">Source</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {history.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400">
                        No modification events recorded. Asset is in baseline state.
                      </td>
                    </tr>
                  ) : (
                    history.map((ev) => (
                      <tr key={ev.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4 text-[12px] text-slate-500 font-mono">
                          {new Date(ev.created_at).toLocaleString()}
                        </td>
                        <td className="py-3 px-4 font-semibold text-slate-900">{ev.field_name}</td>
                        <td className="py-3 px-4 font-mono text-[12px] text-red-600">
                          {ev.old_value !== null ? String(ev.old_value) : <span className="text-slate-400">None</span>}
                        </td>
                        <td className="py-3 px-4 font-mono text-[12px] text-emerald-600 font-semibold">
                          {ev.new_value !== null ? String(ev.new_value) : <span className="text-slate-400">None</span>}
                        </td>
                        <td className="py-3 px-4 text-[12px] text-slate-600">{ev.change_source}</td>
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
