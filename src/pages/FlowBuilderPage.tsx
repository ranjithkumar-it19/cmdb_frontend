import { useState } from 'react';
import {
  Workflow,
  Play,
  Plus,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ShieldAlert,
  Server,
  Mail,
  MessageSquare,
  Ticket,
  Lock,
  Search,
  Filter,
  ArrowRight,
  Sparkles,
  Zap,
  MoreVertical,
  Check,
  RotateCcw,
  Sliders,
  Bell,
  HardDrive,
  UserX,
} from 'lucide-react';

interface AutomationFlow {
  id: string;
  name: string;
  description: string;
  trigger: {
    event: string;
    icon: any;
    color: string;
  };
  condition: string;
  actions: {
    name: string;
    type: string;
    icon: any;
  }[];
  enabled: boolean;
  totalRuns: number;
  successRate: number;
  lastTriggered: string;
  category: 'Security' | 'Lifecycle' | 'Hygiene' | 'Compliance';
}

const initialFlows: AutomationFlow[] = [
  {
    id: 'flow-1',
    name: 'Rogue Device Detection & Immediate 802.1X Quarantine',
    description: 'When an unmanaged device is discovered on production subnets, notify Security Operations in Slack and isolate the switch port.',
    trigger: {
      event: 'New Unmanaged Asset Discovered',
      icon: ShieldAlert,
      color: 'text-red-600 bg-red-50 border-red-200',
    },
    condition: 'Subnet = 10.0.20.0/24 AND MDM Enrolled = False',
    actions: [
      { name: 'Send Slack Alert to #sec-ops', type: 'Notification', icon: MessageSquare },
      { name: 'Quarantine Switch Port via 802.1X', type: 'Network Action', icon: Lock },
      { name: 'Create Jira Security Incident', type: 'ITSM', icon: Ticket },
    ],
    enabled: true,
    totalRuns: 42,
    successRate: 100,
    lastTriggered: '14 minutes ago',
    category: 'Security',
  },
  {
    id: 'flow-2',
    name: 'Critical CVE Zero-Day Patch & Escalation Workflow',
    description: 'When a new CVE with CVSS >= 9.0 and known in-the-wild exploitation is correlated, escalate to system owners.',
    trigger: {
      event: 'Critical CVE Detected (CVSS >= 9.0)',
      icon: Zap,
      color: 'text-orange-600 bg-orange-50 border-orange-200',
    },
    condition: 'Exploited in Wild = True AND Environment = Production',
    actions: [
      { name: 'Notify Server Administrator Email', type: 'Notification', icon: Mail },
      { name: 'Create P1 Incident in ServiceNow', type: 'ITSM', icon: Ticket },
      { name: 'Trigger Emergency Patch Group Deployment', type: 'Remediation', icon: Play },
    ],
    enabled: true,
    totalRuns: 128,
    successRate: 98.4,
    lastTriggered: '2 hours ago',
    category: 'Security',
  },
  {
    id: 'flow-3',
    name: 'Hardware Warranty Expiration & Procurement Refresh',
    description: 'Track hardware expiring within 30 days and automatically queue procurement refresh quotes.',
    trigger: {
      event: 'Hardware Warranty Expiring < 30 Days',
      icon: Clock,
      color: 'text-amber-600 bg-amber-50 border-amber-200',
    },
    condition: 'Asset Type IN (Server, Workstation) AND Replacement Cost > $1,000',
    actions: [
      { name: 'Generate OEM Replacement Estimate', type: 'Reporting', icon: HardDrive },
      { name: 'Send Digest to Procurement Team', type: 'Notification', icon: Mail },
    ],
    enabled: true,
    totalRuns: 310,
    successRate: 99.1,
    lastTriggered: 'Yesterday at 09:00 AM',
    category: 'Lifecycle',
  },
  {
    id: 'flow-4',
    name: 'Stale Endpoint Detection & Active Directory Decommission',
    description: 'When an endpoint stops sending discovery telemetry for > 60 days, flag asset and disable domain account.',
    trigger: {
      event: 'No Telemetry Check-in > 60 Days',
      icon: AlertTriangle,
      color: 'text-slate-600 bg-slate-100 border-slate-300',
    },
    condition: 'Asset Status = Active AND Owner != NULL',
    actions: [
      { name: 'Mark Asset Status as Decommissioned', type: 'CMDB Update', icon: Server },
      { name: 'Disable Active Directory Computer Account', type: 'Directory Service', icon: UserX },
    ],
    enabled: false,
    totalRuns: 89,
    successRate: 96.6,
    lastTriggered: '3 days ago',
    category: 'Hygiene',
  },
];

export default function FlowBuilderPage() {
  const [flows, setFlows] = useState<AutomationFlow[]>(initialFlows);
  const [selectedFlow, setSelectedFlow] = useState<AutomationFlow>(initialFlows[0]);
  const [activeTab, setActiveTab] = useState<'flows' | 'canvas' | 'logs'>('flows');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [simulationRunning, setSimulationRunning] = useState(false);
  const [simulationToast, setSimulationToast] = useState<string | null>(null);

  const toggleFlow = (id: string) => {
    setFlows((prev) =>
      prev.map((f) => (f.id === id ? { ...f, enabled: !f.enabled } : f))
    );
  };

  const runSimulation = (flow: AutomationFlow) => {
    setSimulationRunning(true);
    setTimeout(() => {
      setSimulationRunning(false);
      setSimulationToast(`Simulation succeeded: "${flow.name}" executed all ${flow.actions.length} actions without error.`);
      setTimeout(() => setSimulationToast(null), 4000);
    }, 1200);
  };

  const filteredFlows = flows.filter((f) => {
    const matchesSearch =
      f.name.toLowerCase().includes(search.toLowerCase()) ||
      f.description.toLowerCase().includes(search.toLowerCase());
    const matchesCat = categoryFilter === 'All' || f.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="p-6 max-w-[1440px] mx-auto space-y-6 font-sans">
      {/* Simulation Toast */}
      {simulationToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white text-[13px] px-4 py-3 rounded-lg shadow-xl flex items-center gap-2.5 border border-slate-700 animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{simulationToast}</span>
        </div>
      )}

      {/* ─── PAGE HEADER ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#181929]/10 border border-[#181929]/20 flex items-center justify-center text-[#181929] shrink-0">
            <Workflow className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
                Atlas Flow Builder
              </h1>
              <span className="bg-[#181929]/10 text-[#181929] border border-[#181929]/20 text-[11px] font-semibold px-2 py-0.5 rounded-md flex items-center gap-1">
                <Sparkles className="h-3 w-3" /> Event Automation
              </span>
            </div>
            <p className="text-[12px] text-slate-500">
              Automated trigger-to-action pipelines for asset discovery, CVE alerts, and lifecycle operations
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">

        </div>
      </div>

      {/* ─── KPI METRICS ROW ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-4 shadow-xs">
          <div className="text-[12px] font-semibold text-slate-500">Configured Flows</div>
          <div className="text-[28px] font-bold text-slate-900 mt-1">{flows.length} Rules</div>
          <div className="text-[11px] text-emerald-600 font-medium mt-1">
            {flows.filter((f) => f.enabled).length} Active &amp; Monitoring
          </div>
        </div>

        <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-4 shadow-xs">
          <div className="text-[12px] font-semibold text-slate-500">Total Executions</div>
          <div className="text-[28px] font-bold text-slate-900 mt-1">
            {flows.reduce((acc, f) => acc + f.totalRuns, 0).toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Last 30 days across all subnets</div>
        </div>

        <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-4 shadow-xs border-l-4 border-l-emerald-500">
          <div className="text-[12px] font-semibold text-emerald-800">Success Rate</div>
          <div className="text-[28px] font-bold text-emerald-700 mt-1">99.2%</div>
          <div className="text-[11px] text-emerald-600 mt-1">Zero webhook drops recorded</div>
        </div>

        <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-4 shadow-xs border-l-4 border-l-purple-500">
          <div className="text-[12px] font-semibold text-purple-800">Connected Integrations</div>
          <div className="text-[28px] font-bold text-purple-700 mt-1">5 Endpoints</div>
          <div className="text-[11px] text-purple-600 mt-1">Slack, Jira, ServiceNow, 802.1X, AD</div>
        </div>
      </div>

      {/* ─── VIEW TABS ─── */}
      <div className="flex items-center gap-2 border-b border-[#e6e8eb] pb-2 text-[13px]">
        {[
          { key: 'flows', label: 'Active Automation Flows' },
          { key: 'canvas', label: 'Visual Flow Canvas' },
          { key: 'logs', label: 'Execution Audit Trail' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer ${activeTab === tab.key
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ─── TAB 1: FLOWS LIST ─── */}
      {activeTab === 'flows' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search flow name, trigger, or action..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-[13px] bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:border-[#181929] focus:bg-white transition-colors"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter className="h-3.5 w-3.5 text-slate-400" />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="text-[12px] bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-[#181929]"
              >
                <option value="All">All Categories</option>
                <option value="Security">Security</option>
                <option value="Lifecycle">Lifecycle</option>
                <option value="Hygiene">Hygiene</option>
              </select>
            </div>
          </div>

          <div className="space-y-3">
            {filteredFlows.map((flow) => {
              const TriggerIcon = flow.trigger.icon;
              const isSelected = selectedFlow.id === flow.id;

              return (
                <div
                  key={flow.id}
                  onClick={() => setSelectedFlow(flow)}
                  className={`bg-white border rounded-[10px] p-5 shadow-xs transition-all cursor-pointer ${isSelected
                    ? 'border-[#181929] ring-1 ring-[#181929]/30'
                    : 'border-[#e6e8eb] hover:border-slate-300'
                    }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-3 flex-1">
                      <div className="flex items-center gap-2.5">
                        <span className="font-bold text-[15px] text-slate-900 tracking-tight">
                          {flow.name}
                        </span>
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${flow.category === 'Security'
                            ? 'bg-red-50 text-red-700 border border-red-200'
                            : flow.category === 'Lifecycle'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-blue-50 text-blue-700 border border-blue-200'
                            }`}
                        >
                          {flow.category}
                        </span>
                      </div>

                      <p className="text-[12px] text-slate-500">{flow.description}</p>

                      {/* Visual Flow Representation */}
                      <div className="flex flex-wrap items-center gap-2 text-[12px] pt-1">
                        {/* Trigger */}
                        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md border font-medium ${flow.trigger.color}`}>
                          <TriggerIcon className="h-3.5 w-3.5" />
                          <span>{flow.trigger.event}</span>
                        </div>

                        <ArrowRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />

                        {/* Condition */}
                        <div className="bg-slate-100 border border-slate-200 text-slate-700 px-2.5 py-1 rounded-md font-mono text-[11px]">
                          IF {flow.condition}
                        </div>

                        <ArrowRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />

                        {/* Actions */}
                        <div className="flex items-center gap-1.5">
                          {flow.actions.map((act) => {
                            const ActIcon = act.icon;
                            return (
                              <div
                                key={act.name}
                                className="flex items-center gap-1 bg-emerald-50 border border-emerald-200 text-emerald-800 px-2 py-1 rounded-md font-medium text-[11px]"
                              >
                                <ActIcon className="h-3 w-3" />
                                <span>{act.name}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Right Controls & Stats */}
                    <div className="flex lg:flex-col items-center lg:items-end justify-between gap-3 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                      <div className="flex items-center gap-3">
                        <span className="text-[12px] text-slate-500">
                          {flow.enabled ? (
                            <span className="text-emerald-700 font-semibold flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Active
                            </span>
                          ) : (
                            <span className="text-slate-400 font-medium">Disabled</span>
                          )}
                        </span>

                        {/* Toggle Switch */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFlow(flow.id);
                          }}
                          className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors ${flow.enabled ? 'bg-[#181929]' : 'bg-slate-300'
                            }`}
                        >
                          <div
                            className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${flow.enabled ? 'translate-x-5' : 'translate-x-0'
                              }`}
                          />
                        </button>
                      </div>

                      <div className="text-right text-[11px] text-slate-400">
                        <div>
                          <strong className="text-slate-700 font-mono">{flow.totalRuns}</strong> runs •{' '}
                          <strong className="text-emerald-700 font-mono">{flow.successRate}%</strong> success
                        </div>
                        <div className="mt-0.5">Last run: {flow.lastTriggered}</div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ─── TAB 2: VISUAL FLOW CANVAS ─── */}
      {activeTab === 'canvas' && (
        <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-6 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-[#e6e8eb] pb-4">
            <div>
              <h2 className="text-[16px] font-bold text-slate-900 tracking-tight">
                Flow Architecture: {selectedFlow.name}
              </h2>
              <p className="text-[12px] text-slate-500">
                Visual execution pipeline triggered by Atlas Discovery &amp; Ingestion Engine
              </p>
            </div>


          </div>

          {/* Interactive Flowchart Diagram */}
          <div className="bg-[#fcfdfe] border border-dashed border-slate-300 rounded-xl p-8 flex flex-col items-center space-y-6">
            {/* Step 1: Trigger Node */}
            <div className="w-full max-w-md bg-white border-2 border-[#181929] rounded-lg p-4 shadow-sm relative text-center">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#181929] text-white text-[10px] uppercase font-bold px-2 py-0.5 rounded-full tracking-wider">
                Event Trigger
              </div>
              <div className="flex items-center justify-center gap-2 mt-1">
                <selectedFlow.trigger.icon className="h-5 w-5 text-[#181929]" />
                <span className="font-bold text-slate-900 text-[14px]">
                  {selectedFlow.trigger.event}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Listens on CMDB Discovery Queue &amp; Ingestion Workers
              </p>
            </div>

            {/* Connecting Arrow */}
            <div className="flex flex-col items-center">
              <div className="w-0.5 h-6 bg-slate-300" />
              <div className="w-2 h-2 rotate-45 border-b-2 border-r-2 border-slate-400 -mt-1" />
            </div>

            {/* Step 2: Condition Decision Diamond / Box */}
            <div className="w-full max-w-md bg-amber-50/70 border-2 border-amber-300 rounded-lg p-4 shadow-sm relative text-center">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-500 text-white text-[10px] uppercase font-bold px-2 py-0.5 rounded-full tracking-wider">
                Rule Condition Check
              </div>
              <div className="font-mono text-[12px] font-bold text-amber-900 mt-1">
                {selectedFlow.condition}
              </div>
              <p className="text-[11px] text-amber-700 mt-1">Evaluated in real-time on observation payload</p>
            </div>

            {/* Connecting Arrow */}
            <div className="flex flex-col items-center">
              <div className="w-0.5 h-6 bg-slate-300" />
              <div className="w-2 h-2 rotate-45 border-b-2 border-r-2 border-slate-400 -mt-1" />
            </div>

            {/* Step 3: Action Nodes (Parallel / Sequential) */}
            <div className="w-full max-w-2xl grid grid-cols-1 md:grid-cols-3 gap-4">
              {selectedFlow.actions.map((act, index) => {
                const ActIcon = act.icon;
                return (
                  <div
                    key={act.name}
                    className="bg-white border-2 border-emerald-400 rounded-lg p-4 shadow-sm relative text-center flex flex-col justify-between"
                  >
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-emerald-600 text-white text-[10px] uppercase font-bold px-2 py-0.5 rounded-full tracking-wider whitespace-nowrap">
                      Action #{index + 1}: {act.type}
                    </div>
                    <div className="flex flex-col items-center gap-2 mt-2">
                      <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center">
                        <ActIcon className="h-4 w-4" />
                      </div>
                      <span className="font-semibold text-slate-900 text-[12px]">
                        {act.name}
                      </span>
                    </div>
                    <span className="text-[10px] text-emerald-700 font-mono mt-2 block">
                      Status: Automated OK
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ─── TAB 3: EXECUTION LOGS ─── */}
      {activeTab === 'logs' && (
        <div className="bg-white border border-[#e6e8eb] rounded-[10px] overflow-hidden shadow-xs">
          <div className="bg-slate-50 px-5 py-3 border-b border-[#e6e8eb] font-bold text-[13px] text-slate-800 uppercase tracking-wider flex items-center justify-between">
            <span>Automation Execution Audit Trail</span>
            <span className="text-[11px] font-normal text-slate-500">Last 10 automation events</span>
          </div>

          <table className="w-full text-left text-[12px]">
            <thead className="bg-slate-50/60 text-slate-600 border-b border-slate-200 font-semibold uppercase text-[11px]">
              <tr>
                <th className="py-2.5 px-4">Timestamp</th>
                <th className="py-2.5 px-4">Automation Rule</th>
                <th className="py-2.5 px-4">Trigger Event</th>
                <th className="py-2.5 px-4">Target Resource</th>
                <th className="py-2.5 px-4">Actions Executed</th>
                <th className="py-2.5 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[
                {
                  time: '14 minutes ago',
                  rule: 'Rogue Device Detection & Immediate Quarantine',
                  event: 'Unmanaged MAC detected on 10.0.20.142',
                  target: '00:1C:42:88:99:11',
                  actions: 'Slack alert sent, 802.1X isolated',
                  status: 'Success',
                },
                {
                  time: '2 hours ago',
                  rule: 'Critical CVE Zero-Day Patch & Escalation',
                  event: 'CVE-2023-9876 detected on CORP-DC-01',
                  target: 'CORP-DC-01.acme.corp',
                  actions: 'ServiceNow INC-90182 created, email dispatched',
                  status: 'Success',
                },
                {
                  time: '5 hours ago',
                  rule: 'Hardware Warranty Expiration & Procurement Refresh',
                  event: 'Warranty expires in 22 days',
                  target: 'CORP-EXCH-02.acme.corp',
                  actions: 'Replacement quote queued to procurement digest',
                  status: 'Success',
                },
                {
                  time: 'Yesterday at 09:00 AM',
                  rule: 'Hardware Warranty Expiration & Procurement Refresh',
                  event: 'Warranty expires in 28 days',
                  target: 'SW-CORE-DIST-01',
                  actions: 'SmartNet renewal reminder dispatched',
                  status: 'Success',
                },
                {
                  time: '2 days ago',
                  rule: 'Rogue Device Detection & Immediate Quarantine',
                  event: 'Unmanaged switch port link up on IDF-04',
                  target: '10.0.20.89',
                  actions: 'Slack alert sent, Jira SEC-441 logged',
                  status: 'Success',
                },
              ].map((log, idx) => (
                <tr key={idx} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono text-slate-500">{log.time}</td>
                  <td className="py-3 px-4 font-semibold text-slate-900">{log.rule}</td>
                  <td className="py-3 px-4 text-slate-600 font-mono text-[11px]">{log.event}</td>
                  <td className="py-3 px-4 font-mono font-medium text-slate-800">{log.target}</td>
                  <td className="py-3 px-4 text-slate-600">{log.actions}</td>
                  <td className="py-3 px-4 text-right">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <CheckCircle2 className="h-3 w-3" /> {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
