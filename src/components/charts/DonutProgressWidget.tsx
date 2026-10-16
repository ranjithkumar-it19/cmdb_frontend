interface Props {
  title: string;
  primaryLabel: string;
  primaryCount: number;
  primaryColor: string;
  secondaryLabel: string;
  secondaryCount: number;
  secondaryColor?: string;
}

export default function DonutProgressWidget({
  title,
  primaryLabel,
  primaryCount,
  primaryColor,
  secondaryLabel,
  secondaryCount,
  secondaryColor = '#e2e8f0',
}: Props) {
  const total = primaryCount + secondaryCount || 1;
  const pct = Math.round((primaryCount / total) * 100);

  // Compact size so both donut and legend fit comfortably without clipping
  const size = 78;
  const strokeWidth = 9;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (primaryCount / total) * circumference;

  return (
    <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-3.5 flex flex-col justify-between shadow-xs">
      <div className="text-[13px] font-semibold text-slate-800 mb-2 truncate" title={title}>
        {title}
      </div>

      <div className="flex items-center gap-3">
        {/* Donut SVG */}
        <div className="relative shrink-0 flex items-center justify-center">
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="rotate-[-90deg]">
            {/* Background Circle */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="transparent"
              stroke={secondaryColor}
              strokeWidth={strokeWidth}
            />
            {/* Active Arc */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="transparent"
              stroke={primaryColor}
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="transition-all duration-500"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
            <span className="text-[13px] font-bold text-slate-800">{pct}%</span>
          </div>
        </div>

        {/* Legend: Stacked label and count so text is never truncated */}
        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="leading-tight">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: primaryColor }} />
              <span className="font-medium text-slate-600">{primaryLabel}</span>
            </div>
            <div className="font-mono font-bold text-slate-800 text-[12px] pl-3.5 mt-0.5">
              {primaryCount.toLocaleString()}
            </div>
          </div>

          <div className="leading-tight">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: secondaryColor }} />
              <span className="font-medium text-slate-500">{secondaryLabel}</span>
            </div>
            <div className="font-mono font-semibold text-slate-600 text-[12px] pl-3.5 mt-0.5">
              {secondaryCount.toLocaleString()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
