import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { DepartmentVulnBar } from '../../types';

interface Props {
  dataBySeverity: Record<string, DepartmentVulnBar[]>;
}

export default function DepartmentVulnHorizontalChart({ dataBySeverity }: Props) {
  const [severity, setSeverity] = useState<'critical' | 'high' | 'medium' | 'low'>('critical');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const currentBars = dataBySeverity[severity] || [];
  const maxCount = Math.max(...currentBars.map((b) => b.count), 1500);

  return (
    <div className="w-full space-y-4">
      {/* Header with Severity dropdown filter */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[15px] font-semibold text-slate-800">
          <span>Assets with</span>
          <div className="relative inline-block">
            <button
              type="button"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border border-slate-200 bg-slate-50 text-[13px] font-medium text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <span className="capitalize">{severity}</span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
            </button>

            {dropdownOpen && (
              <div className="absolute left-0 mt-1 w-32 bg-white rounded-lg shadow-lg border border-slate-200 py-1 z-30">
                {(['critical', 'high', 'medium', 'low'] as const).map((sev) => (
                  <button
                    key={sev}
                    type="button"
                    onClick={() => {
                      setSeverity(sev);
                      setDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 text-[13px] capitalize hover:bg-slate-100 transition-colors ${
                      severity === sev ? 'font-semibold text-orange-600 bg-orange-50' : 'text-slate-700'
                    }`}
                  >
                    {sev}
                  </button>
                ))}
              </div>
            )}
          </div>
          <span>Vulnerabilities by Department</span>
        </div>
      </div>

      {/* Horizontal Bar rows */}
      <div className="space-y-3.5 pt-2">
        {currentBars.map((bar) => {
          const widthPct = Math.min(Math.round((bar.count / maxCount) * 100), 100);
          return (
            <div key={bar.department} className="space-y-1">
              <div className="flex items-center justify-between text-[13px]">
                <div className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-[2px]"
                    style={{ backgroundColor: bar.color }}
                  />
                  <span className="font-medium text-slate-700">{bar.department}</span>
                </div>
                <span className="font-mono text-slate-500 text-[12px] font-medium">
                  {bar.count.toLocaleString()}
                </span>
              </div>
              <div className="h-5 w-full bg-slate-100 rounded-md overflow-hidden p-0.5 flex items-center">
                <div
                  className="h-full rounded-[4px] transition-all duration-500"
                  style={{
                    width: `${widthPct}%`,
                    backgroundColor: bar.color,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
