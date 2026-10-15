import { useEffect, useState } from 'react';
import { discoveryApi } from '../api/client';
import type { DiscoverySource, DiscoveryJob, DiscoveryJobEvent } from '../types';
import {
  Play, Loader2, RefreshCw, Radio, X
} from 'lucide-react';

export default function DiscoveryPage() {
  const [sources, setSources] = useState<DiscoverySource[]>([]);
  const [jobs, setJobs] = useState<DiscoveryJob[]>([]);
  const [selectedSourceId, setSelectedSourceId] = useState<string>('');
  const [targetsInput, setTargetsInput] = useState<string>('');
  const [activeJobEvents, setActiveJobEvents] = useState<DiscoveryJobEvent[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [launching, setLaunching] = useState(false);

  const loadData = async () => {
    try {
      const [srcRes, jobRes] = await Promise.all([
        discoveryApi.listSources(),
        discoveryApi.listJobs(),
      ]);
      setSources(srcRes);
      setJobs(jobRes);
      if (srcRes.length > 0 && !selectedSourceId) {
        setSelectedSourceId(srcRes[0].id);
      }
    } catch (err) {
      console.error('Failed to load discovery data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 8000);
    return () => clearInterval(interval);
  }, []);

  const handleLaunch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSourceId) return;
    setLaunching(true);
    try {
      const targets = targetsInput
        .split('\n')
        .map(t => t.trim())
        .filter(Boolean);

      const job = await discoveryApi.createJob(selectedSourceId, targets.length > 0 ? targets : undefined);
      setTargetsInput('');
      setSelectedJobId(job.id);
      await loadData();
    } catch (err) {
      console.error('Failed to launch discovery job:', err);
    } finally {
      setLaunching(false);
    }
  };

  const handleSelectJob = async (jobId: string) => {
    setSelectedJobId(jobId);
    try {
      const events = await discoveryApi.jobEvents(jobId);
      setActiveJobEvents(events);
    } catch (err) {
      console.error('Failed to load job events:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#0057d2]" />
      </div>
    );
  }

  const selectedSource = sources.find(s => s.id === selectedSourceId);

  return (
    <div className="space-y-0">
      {/* ─── CHROME BAND (#f5f6f7) - Scan Launcher & Config ─── */}
      <section className="bg-[#f5f6f7] border-b border-[#e1e4e8] py-8 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Scan Launcher Form */}
          <div className="lg:col-span-2 bg-[#ffffff] border border-[#d8dcde] rounded-[8px] p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#e1e4e8]">
                <Radio className="h-5 w-5 text-[#0057d2]" />
                <h2 className="text-[18px] font-semibold text-[#000000]">Trigger Discovery Scan</h2>
              </div>

              <form onSubmit={handleLaunch} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Discovery Source & Adapter Profile */}
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[13px] font-medium text-[#223548] mb-1.5">
                        Discovery Source & Adapter Profile
                      </label>
                      <select
                        value={selectedSourceId}
                        onChange={e => setSelectedSourceId(e.target.value)}
                        className="w-full bg-[#ffffff] border border-[#c2c8cf] rounded-[8px] px-3.5 py-2.5 text-[14px] text-[#000000] focus:outline-none focus:border-[#0057d2]"
                        required
                      >
                        {sources.map(src => (
                          <option key={src.id} value={src.id}>
                            {src.name} ({src.source_type.toUpperCase()})
                          </option>
                        ))}
                      </select>
                    </div>

                    {selectedSource && (
                      <div className="p-3 bg-[#f5f6f7] border border-[#e1e4e8] rounded-[6px] text-[12px] space-y-1.5">
                        <div className="flex items-center justify-between text-[#475e75]">
                          <span className="font-medium text-[#000000]">Collector Engine:</span>
                          <span className="px-1.5 py-0.5 rounded-[4px] bg-[#ebf8ff] text-[#0057d2] font-mono text-[11px] uppercase font-semibold">
                            {selectedSource.source_type}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[#475e75]">
                          <span className="font-medium text-[#000000]">Network Scope:</span>
                          <span className="font-mono text-[#223548] truncate max-w-[200px]">
                            {selectedSource.scope_definition || 'All CIDR Subnets'}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Specific Target IPs or Hostnames */}
                  <div className="flex flex-col justify-between">
                    <div>
                      <label className="block text-[13px] font-medium text-[#223548] mb-1.5">
                        Specific Target IPs or Hostnames <span className="text-[#8997a5] font-normal">(Optional, one per line)</span>
                      </label>
                      <textarea
                        value={targetsInput}
                        onChange={e => setTargetsInput(e.target.value)}
                        rows={4}
                        placeholder="e.g.&#10;192.168.1.10&#10;192.168.1.25&#10;srv-prod-01.corp.local"
                        className="w-full bg-[#ffffff] border border-[#c2c8cf] rounded-[8px] px-3.5 py-2 text-[13px] font-mono text-[#000000] placeholder-[#8997a5] focus:outline-none focus:border-[#0057d2] resize-none"
                      />
                    </div>
                    <p className="mt-1.5 text-[11px] text-[#545454]">
                      Leave empty to execute against the source's preconfigured CIDR scope definition.
                    </p>
                  </div>
                </div>

                {/* Bottom Action & Telemetry Bar */}
                <div className="pt-3 border-t border-[#e1e4e8] flex items-center justify-between">
                  <div className="text-[12px] text-[#475e75] flex items-center gap-2">
                    <span className="w-2 h-2 rounded-[2px] bg-[#107e3e]"></span>
                    <span>Collector Engine Ready</span>
                  </div>
                  <button
                    type="submit"
                    disabled={launching || !selectedSourceId}
                    className="sap-button-primary h-9 px-4 text-[13px]"
                  >
                    {launching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                    <span>{launching ? 'Launching Job...' : 'Execute Scan Pipeline'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Configured Sources Snapshot */}
          <div className="bg-[#ffffff] border border-[#d8dcde] rounded-[8px] p-6">
            <h3 className="text-[16px] font-semibold text-[#000000] mb-3 pb-2 border-b border-[#e1e4e8]">
              Active Collector Adapters
            </h3>
            <div className="space-y-3">
              {sources.map(src => (
                <div key={src.id} className="p-3 bg-[#f5f6f7] border border-[#e1e4e8] rounded-[6px]">
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="font-medium text-[#000000]">{src.name}</span>
                    <span className="px-1.5 py-0.5 rounded-[4px] bg-[#ebf8ff] text-[#0057d2] text-[11px] font-mono">
                      {src.source_type}
                    </span>
                  </div>
                  <div className="text-[12px] text-[#475e75] mt-1 font-mono">
                    Scope: {src.scope_definition || 'All'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── DATA TABLE: JOBS STREAM (#ffffff canvas) ─── */}
      <section className="bg-[#ffffff] py-8 px-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-[20px] font-semibold text-[#000000] mb-4">
            Discovery Job Audit History
          </h2>

          <div className="border border-[#d8dcde] rounded-[8px] overflow-hidden">
            <table className="w-full text-left text-[14px]">
              <thead className="bg-[#f5f6f7] text-[#545454] border-b border-[#d8dcde] text-[13px]">
                <tr>
                  <th className="py-3 px-4">Job Reference</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Targets Scanned</th>
                  <th className="py-3 px-4">Duration / Time</th>
                  <th className="py-3 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e1e4e8]">
                {jobs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-[#545454]">
                      No discovery jobs executed yet.
                    </td>
                  </tr>
                ) : (
                  jobs.map(job => (
                    <tr
                      key={job.id}
                      onClick={() => handleSelectJob(job.id)}
                      className={`hover:bg-[#f5f6f7] cursor-pointer transition-colors ${selectedJobId === job.id ? 'bg-[#ebf8ff]' : ''
                        }`}
                    >
                      <td className="py-3.5 px-4 font-mono text-[13px] text-[#000000]">
                        {job.id}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[4px] text-[12px] font-medium border ${job.status === 'succeeded'
                            ? 'bg-[#e8f5e9] text-[#107e3e] border-[#c8e6c9]'
                            : job.status === 'running'
                              ? 'bg-[#ebf8ff] text-[#0057d2] border-[#b9e2fe]'
                              : job.status === 'failed'
                                ? 'bg-[#ffebee] text-[#ba0517] border-[#ffcdd2]'
                                : 'bg-[#f5f6f7] text-[#545454] border-[#d8dcde]'
                            }`}
                        >
                          <span className="capitalize">{job.status}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-[#223548]">
                        {job.processed_targets} / {job.total_targets} ({job.failed_targets} failed)
                      </td>
                      <td className="py-3.5 px-4 text-[13px] text-[#545454]">
                        {new Date(job.created_at).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <span className="text-[13px] font-medium text-[#0057d2]">Inspect</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Job Event Stream Drawer */}
          {selectedJobId && (
            <div className="mt-6 p-5 border border-[#d8dcde] rounded-[8px] bg-[#f5f6f7]">
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#e1e4e8]">
                <div className="font-semibold text-[14px] text-[#000000]">
                  Execution Log for Job: <span className="font-mono text-[12px]">{selectedJobId}</span>
                </div>
                <button
                  onClick={() => setSelectedJobId(null)}
                  className="p-1 text-[#545454] hover:text-[#000000]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {activeJobEvents.length === 0 ? (
                <div className="text-[13px] text-[#545454] py-2">
                  No discrete telemetry events reported for this job.
                </div>
              ) : (
                <div className="space-y-1.5 font-mono text-[12px] max-h-60 overflow-y-auto">
                  {activeJobEvents.map(ev => (
                    <div key={ev.id} className="flex items-start gap-3 py-1 border-b border-[#e1e4e8]/60">
                      <span className="text-[#8997a5]">{new Date(ev.timestamp).toLocaleTimeString()}</span>
                      <span className="text-[#0057d2] font-semibold uppercase">{ev.event_type}</span>
                      <span className="text-[#223548]">{ev.message}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
