import { useEffect, useState } from 'react';
import { discoveryApi } from '../api/client';
import type { DiscoverySource, DiscoveryJob, DiscoveryJobEvent } from '../types';
import {
  Radio,
  Play,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ShieldCheck,
  Server,
  Network,
  Cloud,
  Laptop,
  Key,
  Plus,
  RefreshCw,
  Search,
  Filter,
  Sliders,
  X,
  ExternalLink,
  ChevronRight,
  Cpu,
  Layers,
  Activity,
  Terminal,
  Zap,
} from 'lucide-react';

interface CredentialProfile {
  id: string;
  name: string;
  type: 'windows' | 'ssh' | 'snmp' | 'cloud' | 'vmware';
  identity: string;
  description: string;
  mappedTargetsCount: number;
  lastValidated: string;
  status: 'valid' | 'warning' | 'expired';
}

const mockCredentials: CredentialProfile[] = [
  {
    id: 'cred-1',
    name: 'Active Directory Domain Admin Scanner',
    type: 'windows',
    identity: 'CORP\\svc_atlas_scan',
    description: 'Privileged WMI/WinRM account with root\\cimv2 & root\\default access for Windows fleet.',
    mappedTargetsCount: 4,
    lastValidated: 'Today, 04:15 AM',
    status: 'valid',
  },
  {
    id: 'cred-2',
    name: 'Production Core Switch SNMPv3 Profile',
    type: 'snmp',
    identity: 'sec-snmpv3-user (authPriv / SHA-256 / AES-128)',
    description: 'Encrypted SNMPv3 credentials for Cisco Catalyst, Nexus & Arista spine-leaf switches.',
    mappedTargetsCount: 2,
    lastValidated: 'Yesterday, 11:30 PM',
    status: 'valid',
  },
  {
    id: 'cred-3',
    name: 'Linux Infrastructure SSH Keypair',
    type: 'ssh',
    identity: 'root / ed25519-prod-discovery-key',
    description: 'ED25519 public key deployed to /root/.ssh/authorized_keys on all Ubuntu/RHEL servers.',
    mappedTargetsCount: 3,
    lastValidated: '2 days ago',
    status: 'valid',
  },
  {
    id: 'cred-4',
    name: 'AWS Cloud Account ReadOnly IAM Role',
    type: 'cloud',
    identity: 'arn:aws:iam::448291038102:role/AtlasCloudSync',
    description: 'Cross-account IAM role with SecurityAudit and AmazonEC2ReadOnlyAccess policies.',
    mappedTargetsCount: 1,
    lastValidated: 'Today, 01:00 AM',
    status: 'valid',
  },
  {
    id: 'cred-5',
    name: 'VMware vCenter Server API Account',
    type: 'vmware',
    identity: 'svc_vcenter_ro@vsphere.local',
    description: 'Read-only service account for querying ESXi host configurations and VM guest topologies.',
    mappedTargetsCount: 1,
    lastValidated: '3 days ago',
    status: 'valid',
  },
];

const mockWorkerThreads = [
  { id: 1, status: 'busy', target: '192.168.1.10 (dc01.corp.local)', protocol: 'WMI / WinRM', phase: 'Querying Installed Software & Hotfixes', progress: 78 },
  { id: 2, status: 'busy', target: '192.168.1.30 (sw-core-dist-01)', protocol: 'SNMPv3', phase: 'Traversing CDP / LLDP Neighbor MIBs', progress: 45 },
  { id: 3, status: 'busy', target: '10.0.20.14 (app-node-01.internal)', protocol: 'SSH (Port 22)', phase: 'Inspecting systemd services & kernel version', progress: 92 },
  { id: 4, status: 'idle', target: '—', protocol: '—', phase: 'Waiting for next queue chunk', progress: 0 },
  { id: 5, status: 'busy', target: '192.168.1.89 (pg-node-b12a.internal)', protocol: 'SSH (Port 22)', phase: 'Hardware CPU / RAM sensor audit', progress: 34 },
  { id: 6, status: 'idle', target: '—', protocol: '—', phase: 'Waiting for next queue chunk', progress: 0 },
  { id: 7, status: 'idle', target: '—', protocol: '—', phase: 'Waiting for next queue chunk', progress: 0 },
  { id: 8, status: 'idle', target: '—', protocol: '—', phase: 'Waiting for next queue chunk', progress: 0 },
  { id: 9, status: 'idle', target: '—', protocol: '—', phase: 'Waiting for next queue chunk', progress: 0 },
  { id: 10, status: 'idle', target: '—', protocol: '—', phase: 'Waiting for next queue chunk', progress: 0 },
];

export default function DiscoveryPage() {
  const [activeTab, setActiveTab] = useState<'targets' | 'queue' | 'credentials' | 'history'>('targets');
  const [sources, setSources] = useState<DiscoverySource[]>([]);
  const [jobs, setJobs] = useState<DiscoveryJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [launchingSourceId, setLaunchingSourceId] = useState<string | null>(null);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [activeJobEvents, setActiveJobEvents] = useState<DiscoveryJobEvent[]>([]);
  const [eventsLoading, setEventsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [credentialNotice, setCredentialNotice] = useState<string | null>(null);
  
  // Modal for new target
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTargetName, setNewTargetName] = useState('');
  const [newTargetType, setNewTargetType] = useState('ip_range');
  const [newTargetScope, setNewTargetScope] = useState('');
  const [newTargetSchedule, setNewTargetSchedule] = useState('0 */4 * * *');
  const [newTargetCredRef, setNewTargetCredRef] = useState('CORP\\svc_atlas_scan');
  const [creatingSource, setCreatingSource] = useState(false);

  const loadData = async () => {
    try {
      const [srcRes, jobRes] = await Promise.all([
        discoveryApi.listSources(),
        discoveryApi.listJobs(),
      ]);
      setSources(srcRes);
      setJobs(jobRes);
      if (jobRes.length > 0 && !selectedJobId) {
        setSelectedJobId(jobRes[0].id);
      }
    } catch (err) {
      console.error('Failed to load discovery data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleTriggerScan = async (sourceId: string) => {
    setLaunchingSourceId(sourceId);
    try {
      const job = await discoveryApi.createJob(sourceId);
      setSelectedJobId(job.id);
      await loadData();
      setActiveTab('queue');
    } catch (err) {
      console.error('Failed to launch discovery scan:', err);
    } finally {
      setLaunchingSourceId(null);
    }
  };

  const handleSelectJob = async (jobId: string) => {
    setSelectedJobId(jobId);
    setEventsLoading(true);
    try {
      const events = await discoveryApi.jobEvents(jobId);
      setActiveJobEvents(events);
    } catch (err) {
      console.error('Failed to load job events:', err);
    } finally {
      setEventsLoading(false);
    }
  };

  useEffect(() => {
    if (selectedJobId) {
      handleSelectJob(selectedJobId);
    }
  }, [selectedJobId]);

  const handleCreateSource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTargetName.trim() || !newTargetScope.trim()) return;
    setCreatingSource(true);
    try {
      await discoveryApi.createSource({
        name: newTargetName.trim(),
        source_type: newTargetType,
        scope_definition: newTargetScope.trim(),
        schedule_cron: newTargetSchedule,
        credentials_ref: newTargetCredRef,
        is_active: true,
      });
      setShowAddModal(false);
      setNewTargetName('');
      setNewTargetScope('');
      await loadData();
    } catch (err) {
      console.error('Failed to create scanning target:', err);
    } finally {
      setCreatingSource(false);
    }
  };

  // Helper to determine target icon and styling
  const getSourceTypeDetails = (type: string) => {
    switch (type.toLowerCase()) {
      case 'ip_range':
      case 'mock':
      case 'subnet':
        return { label: 'IP Range Scan', icon: Network, color: 'text-blue-600 bg-blue-50 border-blue-200' };
      case 'active_directory':
      case 'windows_winrm':
      case 'windows':
        return { label: 'Active Directory / Windows', icon: Server, color: 'text-indigo-600 bg-indigo-50 border-indigo-200' };
      case 'linux_ssh':
      case 'ssh':
        return { label: 'Linux / Unix SSH', icon: Terminal, color: 'text-amber-600 bg-amber-50 border-amber-200' };
      case 'snmp':
        return { label: 'Network Fabric (SNMP)', icon: Activity, color: 'text-emerald-600 bg-emerald-50 border-emerald-200' };
      case 'cloud':
      case 'aws':
      case 'azure':
        return { label: 'Cloud Infrastructure', icon: Cloud, color: 'text-purple-600 bg-purple-50 border-purple-200' };
      case 'lsagent':
      case 'agent':
        return { label: 'LsAgent Endpoint Fleet', icon: Laptop, color: 'text-cyan-600 bg-cyan-50 border-cyan-200' };
      default:
        return { label: 'Network Adapter', icon: Radio, color: 'text-slate-600 bg-slate-50 border-slate-200' };
    }
  };

  const filteredSources = sources.filter(src => {
    const matchesSearch = src.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (src.scope_definition || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'all' || src.source_type.toLowerCase().includes(typeFilter.toLowerCase());
    return matchesSearch && matchesType;
  });

  const selectedJob = jobs.find(j => j.id === selectedJobId);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* ─── HEADER: ATLAS STYLE ─── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#181929]/10 border border-[#181929]/20 flex items-center justify-center text-[#181929] shrink-0">
            <Radio className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-[20px] font-bold text-slate-900 tracking-tight">
                Scanning & Discovery
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#181929]/10 text-[#181929] border border-[#181929]/20">
                Atlas Engine
              </span>
            </div>
            <p className="text-[13px] text-slate-500">
              Configure automated scanning targets, map credential profiles, and monitor real-time discovery engine queues.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-[#181929] text-white rounded-md text-[13px] font-semibold hover:bg-[#282a44] transition-colors shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add Scanning Target</span>
          </button>
        </div>
      </div>

      {/* ─── SCANNER ENGINE TELEMETRY BAR ─── */}
      <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-4 shadow-xs">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 text-[12px]">
          <div className="px-2 first:pl-0">
            <span className="text-slate-400 block text-[11px] font-medium">Scanning Server</span>
            <div className="font-semibold text-slate-800 flex items-center gap-1.5 mt-0.5">
              <Server className="h-3.5 w-3.5 text-slate-400" />
              <span>ATLAS-SCAN-01</span>
            </div>
          </div>

          <div className="px-2 pt-2 sm:pt-0">
            <span className="text-slate-400 block text-[11px] font-medium">Engine Status</span>
            <div className="font-semibold text-emerald-600 flex items-center gap-1.5 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Operational</span>
            </div>
          </div>

          <div className="px-2 pt-2 sm:pt-0">
            <span className="text-slate-400 block text-[11px] font-medium">Active Worker Threads</span>
            <div className="font-semibold text-slate-800 flex items-center gap-1.5 mt-0.5">
              <Cpu className="h-3.5 w-3.5 text-[#181929]" />
              <span>3 / 10 Active</span>
            </div>
          </div>

          <div className="px-2 pt-2 sm:pt-0">
            <span className="text-slate-400 block text-[11px] font-medium">Queue Backlog</span>
            <div className="font-semibold text-slate-800 flex items-center gap-1.5 mt-0.5">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              <span>0 Targets Pending</span>
            </div>
          </div>

          <div className="px-2 pt-2 sm:pt-0">
            <span className="text-slate-400 block text-[11px] font-medium">Asset Radar</span>
            <div className="font-semibold text-blue-600 flex items-center gap-1.5 mt-0.5">
              <Activity className="h-3.5 w-3.5" />
              <span>Listening (ARP/DHCP)</span>
            </div>
          </div>

          <div className="px-2 pt-2 sm:pt-0">
            <span className="text-slate-400 block text-[11px] font-medium">Configured Targets</span>
            <div className="font-semibold text-slate-800 flex items-center gap-1.5 mt-0.5">
              <Layers className="h-3.5 w-3.5 text-slate-400" />
              <span>{sources.length} Active Profiles</span>
            </div>
          </div>
        </div>
      </div>

      {/* ─── SEGMENTED NAVIGATION TABS ─── */}
      <div className="flex items-center gap-2 border-b border-[#e6e8eb]">
        <button
          onClick={() => setActiveTab('targets')}
          className={`pb-3 px-3 text-[13px] font-semibold transition-colors relative flex items-center gap-2 cursor-pointer ${
            activeTab === 'targets'
              ? 'text-slate-900 border-b-2 border-[#181929]'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Network className="h-4 w-4" />
          <span>Scanning Targets</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700">
            {sources.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('queue')}
          className={`pb-3 px-3 text-[13px] font-semibold transition-colors relative flex items-center gap-2 cursor-pointer ${
            activeTab === 'queue'
              ? 'text-slate-900 border-b-2 border-[#181929]'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Cpu className="h-4 w-4" />
          <span>Scanning Queue & Engine</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800">
            3 Active
          </span>
        </button>

        <button
          onClick={() => setActiveTab('credentials')}
          className={`pb-3 px-3 text-[13px] font-semibold transition-colors relative flex items-center gap-2 cursor-pointer ${
            activeTab === 'credentials'
              ? 'text-slate-900 border-b-2 border-[#181929]'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Key className="h-4 w-4" />
          <span>Credential Vault & Mapping</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700">
            {mockCredentials.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`pb-3 px-3 text-[13px] font-semibold transition-colors relative flex items-center gap-2 cursor-pointer ${
            activeTab === 'history'
              ? 'text-slate-900 border-b-2 border-[#181929]'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Clock className="h-4 w-4" />
          <span>Scan History & Audit</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700">
            {jobs.length}
          </span>
        </button>
      </div>

      {/* ─── TAB 1: SCANNING TARGETS ─── */}
      {activeTab === 'targets' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white border border-[#e6e8eb] rounded-[10px] p-3 shadow-xs">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search target name, CIDR subnet, or hostname..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-1.5 text-[13px] border border-slate-200 rounded-md focus:outline-none focus:border-[#181929]"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-slate-400 shrink-0" />
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="text-[13px] border border-slate-200 rounded-md px-3 py-1.5 bg-white text-slate-700 focus:outline-none focus:border-[#181929]"
              >
                <option value="all">All Target Types</option>
                <option value="ip_range">IP Range / Subnet</option>
                <option value="windows">Active Directory / Windows</option>
                <option value="linux">Linux / Unix SSH</option>
                <option value="snmp">Network Devices (SNMP)</option>
                <option value="cloud">Cloud (AWS/Azure)</option>
              </select>
            </div>
          </div>

          {/* Targets Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSources.map((src) => {
              const details = getSourceTypeDetails(src.source_type);
              const IconComp = details.icon;
              const isLaunching = launchingSourceId === src.id;

              return (
                <div
                  key={src.id}
                  className="bg-white border border-[#e6e8eb] hover:border-slate-300 rounded-[10px] p-5 shadow-xs transition-all flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${details.color}`}>
                          <IconComp className="h-4 w-4" />
                        </div>
                        <div>
                          <h3 className="font-bold text-slate-900 text-[14px] leading-tight">
                            {src.name}
                          </h3>
                          <span className="text-[11px] text-slate-400 font-medium">
                            {details.label}
                          </span>
                        </div>
                      </div>

                      <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {src.is_active ? 'ENABLED' : 'PAUSED'}
                      </span>
                    </div>

                    <div className="space-y-2 text-[12px] pt-1">
                      <div className="flex justify-between items-center py-1 border-b border-slate-100">
                        <span className="text-slate-400">Network Scope:</span>
                        <span className="font-mono text-slate-800 font-semibold truncate max-w-[170px]" title={src.scope_definition}>
                          {src.scope_definition || '10.0.0.0/16'}
                        </span>
                      </div>

                      <div className="flex justify-between items-center py-1 border-b border-slate-100">
                        <span className="text-slate-400">Scanning Schedule:</span>
                        <span className="text-slate-700 font-medium">
                          {src.schedule_cron ? 'Every 4 Hours' : 'Daily at 02:00 AM'}
                        </span>
                      </div>

                      <div className="flex justify-between items-center py-1 border-b border-slate-100">
                        <span className="text-slate-400">Credential Profile:</span>
                        <span className="font-mono text-slate-600 text-[11px] truncate max-w-[170px]" title={src.credentials_ref || 'Default Vault'}>
                          {src.credentials_ref || 'CORP\\svc_scan_adm'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">
                      ID: <span className="font-mono text-[10px]">{src.id.substring(0, 8)}...</span>
                    </span>

                    <button
                      onClick={() => handleTriggerScan(src.id)}
                      disabled={isLaunching}
                      className="px-3 py-1.5 bg-[#181929]/10 hover:bg-[#181929]/20 border border-[#181929]/20 text-[#181929] rounded-md text-[12px] font-semibold transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {isLaunching ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          <span>Scanning...</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5 fill-current" />
                          <span>Scan Now</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}

            {/* Quick Add Target Card */}
            <div
              onClick={() => setShowAddModal(true)}
              className="bg-slate-50/60 hover:bg-[#181929]/5 border-2 border-dashed border-slate-300 hover:border-[#181929]/40 rounded-[10px] p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all min-h-[220px]"
            >
              <div className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 mb-2 shadow-2xs">
                <Plus className="h-5 w-5 text-[#181929]" />
              </div>
              <h4 className="font-semibold text-slate-800 text-[13px]">Add New Scanning Target</h4>
              <p className="text-[11px] text-slate-400 max-w-[220px] mt-1">
                Configure IP subnets, Active Directory domains, or cloud VPCs for automated discovery.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ─── TAB 2: SCANNING QUEUE & ENGINE ─── */}
      {activeTab === 'queue' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#e6e8eb] pb-3">
              <div>
                <h3 className="font-bold text-slate-900 text-[14px]">
                  Scanner Worker Thread Pool (10 Concurrent Threads)
                </h3>
                <p className="text-[12px] text-slate-500">
                  Real-time visualization of scanner threads dispatching WMI, SSH, SNMP and TCP port probes.
                </p>
              </div>

              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Scheduler Active
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {mockWorkerThreads.map((t) => (
                <div
                  key={t.id}
                  className={`p-3 rounded-lg border text-[12px] transition-colors ${
                    t.status === 'busy'
                      ? 'bg-[#181929]/5 border-[#181929]/20'
                      : 'bg-slate-50/50 border-slate-200 opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800 text-[11px] font-mono">
                        Thread #{t.id}
                      </span>
                      <span
                        className={`px-1.5 py-0.2 rounded text-[10px] font-semibold uppercase ${
                          t.status === 'busy'
                            ? 'bg-[#181929]/15 text-[#181929]'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {t.status}
                      </span>
                    </div>

                    <span className="font-mono text-slate-500 text-[11px]">
                      {t.protocol}
                    </span>
                  </div>

                  <div className="font-mono text-slate-900 font-semibold truncate mb-1">
                    {t.target}
                  </div>

                  <div className="text-[11px] text-slate-500 truncate mb-2">
                    Phase: {t.phase}
                  </div>

                  {t.status === 'busy' && (
                    <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-[#181929] h-1.5 rounded-full transition-all duration-500"
                        style={{ width: `${t.progress}%` }}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ─── TAB 3: CREDENTIAL VAULT ─── */}
      {activeTab === 'credentials' && (
        <div className="space-y-4">
          <div className="bg-white border border-[#e6e8eb] rounded-[10px] overflow-hidden shadow-xs">
            <div className="p-4 border-b border-[#e6e8eb] flex items-center justify-between bg-slate-50/60">
              <div>
                <h3 className="font-bold text-slate-900 text-[14px]">
                  Encrypted Scanning Credential Profiles
                </h3>
                <p className="text-[12px] text-slate-500">
                  Atlas automatically tries matching credentials based on IP range and port banner response.
                </p>
              </div>

              <button
                onClick={() => setCredentialNotice('Credential profile creation is integrated with the secret store vault.')}
                className="px-3 py-1.5 bg-[#181929] text-white rounded-md text-[12px] font-semibold hover:bg-[#282a44] transition-colors shadow-xs flex items-center gap-1 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Credential</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12px] min-w-[700px]">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold uppercase text-[11px] whitespace-nowrap">
                  <tr>
                    <th className="py-2.5 px-4 w-[28%]">Credential Name</th>
                    <th className="py-2.5 px-4 w-[12%]">Type / Protocol</th>
                    <th className="py-2.5 px-4 w-[24%]">Account / Principal</th>
                    <th className="py-2.5 px-4 w-[16%]">Mapped Scopes</th>
                    <th className="py-2.5 px-4 w-[10%]">Last Validation</th>
                    <th className="py-2.5 px-4 w-[10%] text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {mockCredentials.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/60">
                      <td className="py-3 px-4 font-semibold text-slate-900">
                        <div className="flex items-center gap-2">
                          <Key className="h-3.5 w-3.5 text-[#181929] shrink-0" />
                          <span className="truncate">{c.name}</span>
                        </div>
                        <span className="text-[11px] text-slate-400 font-normal block max-w-xs truncate" title={c.description}>
                          {c.description}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-slate-100 text-slate-700">
                          {c.type}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-700 text-[11px]">
                        <span className="block max-w-[200px] truncate" title={c.identity}>
                          {c.identity}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 font-medium whitespace-nowrap">
                        {c.mappedTargetsCount} Scanning Targets
                      </td>
                      <td className="py-3 px-4 text-slate-500 font-mono text-[11px] whitespace-nowrap">
                        {c.lastValidated}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="h-3 w-3" /> Validated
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

      {/* ─── TAB 4: SCAN HISTORY & AUDIT ─── */}
      {activeTab === 'history' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Jobs Table (2 Cols) */}
          <div className="lg:col-span-2 bg-white border border-[#e6e8eb] rounded-[10px] overflow-hidden shadow-xs">
            <div className="bg-slate-50 px-4 py-3 border-b border-[#e6e8eb] font-bold text-[13px] text-slate-800 flex items-center justify-between">
              <span>Discovery Scan Execution History</span>
              <span className="text-[11px] text-slate-400 font-normal">Click a job to inspect telemetry events</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12px] min-w-[500px]">
                <thead className="bg-slate-50/60 text-slate-600 border-b border-slate-200 font-semibold uppercase text-[11px] whitespace-nowrap">
                  <tr>
                    <th className="py-2.5 px-4">Job Reference</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 px-4">Processed Targets</th>
                    <th className="py-2.5 px-4">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {jobs.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-12 text-center text-slate-400">
                        No discovery jobs executed yet. Trigger a scan from the "Scanning Targets" tab.
                      </td>
                    </tr>
                  ) : (
                    jobs.map((job) => (
                      <tr
                        key={job.id}
                        onClick={() => setSelectedJobId(job.id)}
                        className={`hover:bg-slate-50 cursor-pointer transition-colors ${
                          selectedJobId === job.id ? 'bg-[#181929]/5 border-l-[3px] border-[#181929]' : ''
                        }`}
                      >
                        <td className="py-3 px-4 font-mono font-semibold text-slate-900 text-[11px] whitespace-nowrap">
                          {job.id}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                              job.status === 'succeeded'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : job.status === 'running'
                                ? 'bg-blue-50 text-blue-700 border-blue-200'
                                : job.status === 'failed'
                                ? 'bg-rose-50 text-rose-700 border-rose-200'
                                : 'bg-slate-50 text-slate-700 border-slate-200'
                            }`}
                          >
                            {job.status === 'running' && <Loader2 className="h-2.5 w-2.5 animate-spin" />}
                            <span className="capitalize">{job.status}</span>
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-700 font-medium font-mono text-[11px] whitespace-nowrap">
                          {job.processed_targets} / {job.total_targets} ({job.failed_targets} failed)
                        </td>
                        <td className="py-3 px-4 text-slate-500 font-mono text-[11px] whitespace-nowrap">
                          {new Date(job.created_at).toLocaleString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Job Telemetry Inspector Drawer (1 Col) */}
          <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-4 shadow-xs space-y-4">
            <div className="border-b border-[#e6e8eb] pb-3 flex items-center justify-between">
              <div>
                <h4 className="font-bold text-slate-900 text-[13px]">
                  Scanner Telemetry Log
                </h4>
                <span className="text-[11px] font-mono text-slate-400">
                  {selectedJobId || 'No job selected'}
                </span>
              </div>

              {selectedJob && (
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                    selectedJob.status === 'succeeded' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {selectedJob.status}
                </span>
              )}
            </div>

            {eventsLoading ? (
              <div className="py-12 flex justify-center text-slate-400">
                <Loader2 className="h-6 w-6 animate-spin text-[#181929]" />
              </div>
            ) : activeJobEvents.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-[12px]">
                No discrete telemetry logs for this execution run.
              </div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto font-mono text-[11px]">
                {activeJobEvents.map((ev) => (
                  <div key={ev.id} className="p-2 rounded bg-slate-50 border border-slate-200/60 space-y-1">
                    <div className="flex items-center justify-between text-slate-400 text-[10px]">
                      <span>{new Date(ev.timestamp).toLocaleTimeString()}</span>
                      <span className="text-[#181929] font-semibold uppercase">{ev.event_type}</span>
                    </div>
                    <div className="text-slate-800 break-words">{ev.message}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── MODAL: ADD SCANNING TARGET ─── */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-lg w-full p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#181929]/10 text-[#181929] flex items-center justify-center">
                  <Plus className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-[15px]">
                    Configure New Scanning Target
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Add a subnet, Active Directory domain, or cloud environment.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 text-slate-400 hover:text-slate-700 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSource} className="space-y-4 text-[13px]">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Target Friendly Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Branch Office Subnet 192.168.30.0/24"
                  value={newTargetName}
                  onChange={(e) => setNewTargetName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-md focus:outline-none focus:border-[#181929]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Target Type *
                  </label>
                  <select
                    value={newTargetType}
                    onChange={(e) => setNewTargetType(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-md focus:outline-none focus:border-[#181929] bg-white"
                  >
                    <option value="ip_range">IP Range / Subnet</option>
                    <option value="windows_winrm">Active Directory / Windows</option>
                    <option value="linux_ssh">Linux / Unix SSH</option>
                    <option value="snmp">Network Devices (SNMP)</option>
                    <option value="cloud">Cloud AWS / Azure</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Scanning Schedule
                  </label>
                  <select
                    value={newTargetSchedule}
                    onChange={(e) => setNewTargetSchedule(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-md focus:outline-none focus:border-[#181929] bg-white"
                  >
                    <option value="0 */4 * * *">Every 4 Hours</option>
                    <option value="0 */1 * * *">Every 1 Hour</option>
                    <option value="0 2 * * *">Daily at 02:00 AM</option>
                    <option value="manual">Manual / Ad-Hoc Only</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Target Scope Definition (CIDR / Hostname) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 192.168.30.0/24 or CORP.LOCAL"
                  value={newTargetScope}
                  onChange={(e) => setNewTargetScope(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-md font-mono text-[12px] focus:outline-none focus:border-[#181929]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Assigned Credential Profile
                </label>
                <select
                  value={newTargetCredRef}
                  onChange={(e) => setNewTargetCredRef(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-md focus:outline-none focus:border-[#181929] bg-white font-mono text-[12px]"
                >
                  {mockCredentials.map((c) => (
                    <option key={c.id} value={c.identity}>
                      {c.name} ({c.type.toUpperCase()})
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-slate-200 rounded-md text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingSource}
                  className="px-4 py-2 bg-[#181929] text-white rounded-md font-semibold hover:bg-[#282a44] transition-colors shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {creatingSource && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{creatingSource ? 'Saving...' : 'Save Target'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {credentialNotice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 top-4 z-50 flex max-w-sm items-start gap-3 rounded-lg border border-slate-200 bg-white p-4 text-[13px] text-slate-700 shadow-lg"
        >
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <p className="flex-1">{credentialNotice}</p>
          <button
            type="button"
            onClick={() => setCredentialNotice(null)}
            aria-label="Dismiss notification"
            className="text-slate-400 transition-colors hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
