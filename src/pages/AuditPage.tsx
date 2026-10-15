import { useEffect, useState } from 'react';
import { auditApi } from '../api/client';
import type { AuditLog } from '../types';
import { Shield, Loader2, CheckCircle2, AlertTriangle, RefreshCw } from 'lucide-react';

const statusIcon: Record<string, any> = {
  success: CheckCircle2,
  failure: AlertTriangle,
  warning: AlertTriangle,
};

export default function AuditPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAuditLogs = async () => {
    setLoading(true);
    try {
      const res = await auditApi.list(50);
      setLogs(res);
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAuditLogs();
  }, []);

  return (
    <div className="space-y-0">

      {/* ─── DATA TABLE ZONE (#ffffff canvas ground) ─── */}
      <section className="bg-[#ffffff] py-8 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="border border-[#d8dcde] rounded-[8px] overflow-hidden">
            <table className="w-full text-left text-[14px]">
              <thead className="bg-[#f5f6f7] text-[#545454] border-b border-[#d8dcde] text-[13px]">
                <tr>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Operator / Actor</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Target Resource</th>
                  <th className="py-3 px-4">IP Address</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e1e4e8]">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-16 text-center text-[#545454]">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto text-[#0057d2] mb-2" />
                      <span>Loading audit trail...</span>
                    </td>
                  </tr>
                ) : logs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-16 text-center text-[#545454]">
                      No audit events recorded yet.
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => {
                    const Icon = statusIcon[log.status] || CheckCircle2;
                    return (
                      <tr key={log.id} className="hover:bg-[#f5f6f7] transition-colors">
                        <td className="py-3.5 px-4 font-mono text-[12px] text-[#545454]">
                          {new Date(log.created_at).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-[#000000]">{log.user_email || 'System Engine'}</div>
                          <div className="text-[11px] font-mono text-[#8997a5]">
                            {log.user_id ? log.user_id.substring(0, 8) + '...' : 'Internal Process'}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[13px] text-[#0057d2] font-semibold">
                          {log.action}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="text-[#223548] font-medium">{log.resource_type}</div>
                          <div className="text-[11px] font-mono text-[#475e75]">
                            {log.resource_id ? log.resource_id.substring(0, 8) + '...' : '—'}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[12px] text-[#545454]">
                          {log.ip_address || '127.0.0.1'}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[4px] text-[12px] font-medium border ${log.status === 'success'
                              ? 'bg-[#e8f5e9] text-[#107e3e] border-[#c8e6c9]'
                              : 'bg-[#ffebee] text-[#ba0517] border-[#ffcdd2]'
                              }`}
                          >
                            <Icon className="h-3 w-3" />
                            <span className="capitalize">{log.status}</span>
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
