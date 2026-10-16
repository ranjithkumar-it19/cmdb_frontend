import { useState } from 'react';

interface Props {
  data: Record<string, number>;
}

export default function ServersAtRiskGauge({ data }: Props) {
  const [hoveredTier, setHoveredTier] = useState<string | null>(null);

  const medium = data['Medium'] || 1180;
  const high = data['High'] || 620;
  const critical = data['Critical'] || 312;
  const total = medium + high + critical;

  // Arc configuration (180 degrees total)
  const size = 200;
  const cx = 100;
  const cy = 90;
  const r = 70;
  const strokeWidth = 20;

  // Fractions of the semicircle (180 deg)
  const medDeg = (medium / total) * 180;
  const highDeg = (high / total) * 180;

  // Helper to describe SVG arc
  function describeArc(x: number, y: number, radius: number, startAngle: number, endAngle: number) {
    const start = polarToCartesian(x, y, radius, endAngle);
    const end = polarToCartesian(x, y, radius, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
    return ['M', start.x, start.y, 'A', radius, radius, 0, largeArcFlag, 0, end.x, end.y].join(' ');
  }

  function polarToCartesian(centerX: number, centerY: number, radius: number, angleInDegrees: number) {
    const angleInRadians = ((angleInDegrees - 180) * Math.PI) / 180.0;
    return {
      x: centerX + radius * Math.cos(angleInRadians),
      y: centerY + radius * Math.sin(angleInRadians),
    };
  }

  const arc1 = describeArc(cx, cy, r, 0, medDeg);
  const arc2 = describeArc(cx, cy, r, medDeg, medDeg + highDeg);
  const arc3 = describeArc(cx, cy, r, medDeg + highDeg, 180);

  return (
    <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-6 pt-2">
      {/* Semicircle Gauge SVG */}
      <div className="relative flex items-center justify-center">
        <svg width={size} height={110} viewBox={`0 0 ${size} 110`} className="overflow-visible select-none">
          {/* Background Track */}
          <path
            d={describeArc(cx, cy, r, 0, 180)}
            fill="none"
            stroke="#f1f5f9"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />

          {/* Medium segment (Blue) */}
          <path
            d={arc1}
            fill="none"
            stroke="#38bdf8"
            strokeWidth={hoveredTier === 'Medium' ? strokeWidth + 4 : strokeWidth}
            strokeLinecap="round"
            className="transition-all duration-200 cursor-pointer"
            onMouseEnter={() => setHoveredTier('Medium')}
            onMouseLeave={() => setHoveredTier(null)}
          />

          {/* High segment (Orange) */}
          <path
            d={arc2}
            fill="none"
            stroke="#f97316"
            strokeWidth={hoveredTier === 'High' ? strokeWidth + 4 : strokeWidth}
            strokeLinecap="round"
            className="transition-all duration-200 cursor-pointer"
            onMouseEnter={() => setHoveredTier('High')}
            onMouseLeave={() => setHoveredTier(null)}
          />

          {/* Critical segment (Red) */}
          <path
            d={arc3}
            fill="none"
            stroke="#ef4444"
            strokeWidth={hoveredTier === 'Critical' ? strokeWidth + 4 : strokeWidth}
            strokeLinecap="round"
            className="transition-all duration-200 cursor-pointer"
            onMouseEnter={() => setHoveredTier('Critical')}
            onMouseLeave={() => setHoveredTier(null)}
          />
        </svg>

        {/* Center Total Count */}
        <div className="absolute bottom-1 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-[20px] font-bold text-slate-800 leading-tight">
            {hoveredTier ? (data[hoveredTier] || 0).toLocaleString() : total.toLocaleString()}
          </span>
          <span className="text-[11px] text-slate-400 font-medium">
            {hoveredTier ? `${hoveredTier} Risk` : 'Total At Risk'}
          </span>
        </div>
      </div>

      {/* Legend on Right side */}
      <div className="w-full sm:w-44 space-y-2.5 text-[13px]">
        <div
          onMouseEnter={() => setHoveredTier('Medium')}
          onMouseLeave={() => setHoveredTier(null)}
          className={`flex items-center justify-between p-1 rounded-md transition-colors cursor-pointer ${
            hoveredTier === 'Medium' ? 'bg-sky-50 font-semibold' : ''
          }`}
        >
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-[3px] bg-[#38bdf8] shrink-0" />
            <span className="text-slate-700">Medium</span>
          </div>
          <span className="font-mono text-slate-600 font-medium">{medium.toLocaleString()}</span>
        </div>

        <div
          onMouseEnter={() => setHoveredTier('High')}
          onMouseLeave={() => setHoveredTier(null)}
          className={`flex items-center justify-between p-1 rounded-md transition-colors cursor-pointer ${
            hoveredTier === 'High' ? 'bg-orange-50 font-semibold' : ''
          }`}
        >
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-[3px] bg-[#f97316] shrink-0" />
            <span className="text-slate-700">High</span>
          </div>
          <span className="font-mono text-slate-600 font-medium">{high.toLocaleString()}</span>
        </div>

        <div
          onMouseEnter={() => setHoveredTier('Critical')}
          onMouseLeave={() => setHoveredTier(null)}
          className={`flex items-center justify-between p-1 rounded-md transition-colors cursor-pointer ${
            hoveredTier === 'Critical' ? 'bg-red-50 font-semibold' : ''
          }`}
        >
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-[3px] bg-[#ef4444] shrink-0" />
            <span className="text-slate-700">Critical</span>
          </div>
          <span className="font-mono text-slate-600 font-medium">{critical.toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
}
