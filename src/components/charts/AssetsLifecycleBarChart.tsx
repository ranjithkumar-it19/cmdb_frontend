import { useState } from 'react';
import type { LifecyclePeriod } from '../../types';

interface Props {
  data: LifecyclePeriod[];
}

export default function AssetsLifecycleBarChart({ data }: Props) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const maxVal = 60000;
  const yTicks = [0, 15000, 30000, 45000, 60000];
  const chartHeight = 220;
  const chartWidth = 480;
  const barWidth = 62;

  return (
    <div className="w-full flex flex-col md:flex-row items-center justify-between gap-6">
      {/* SVG Stacked Bar Chart */}
      <div className="flex-1 w-full relative">
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight + 40}`}
          className="w-full h-[240px] select-none overflow-visible"
        >
          {/* Horizontal Grid lines and Y-axis labels */}
          {yTicks.map((tick) => {
            const y = chartHeight - (tick / maxVal) * chartHeight + 10;
            return (
              <g key={tick}>
                <line
                  x1="45"
                  y1={y}
                  x2={chartWidth - 10}
                  y2={y}
                  stroke="#f1f5f9"
                  strokeWidth="1.5"
                />
                <text
                  x="38"
                  y={y + 4}
                  textAnchor="end"
                  className="text-[11px] fill-[#94a3b8] font-sans font-medium"
                >
                  {tick === 0 ? '0' : `${tick / 1000}K`}
                </text>
              </g>
            );
          })}

          {/* Stacked Bars */}
          {data.map((item, idx) => {
            const x = 70 + idx * 95;

            // Heights proportional to 60K
            const hSupported = (item.supported / maxVal) * chartHeight;
            const hEol = (item.end_of_life / maxVal) * chartHeight;
            const hEos = (item.end_of_support / maxVal) * chartHeight;

            // Y coordinates from bottom up
            const yBase = chartHeight + 10;
            const ySupported = yBase - hSupported;
            const yEol = ySupported - hEol;
            const yEos = yEol - hEos;

            const isHovered = hoveredIndex === idx;

            return (
              <g
                key={item.period}
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
                className="cursor-pointer transition-opacity duration-150"
                opacity={hoveredIndex === null || isHovered ? 1 : 0.75}
              >
                {/* Supported segment (Cyan) */}
                <rect
                  x={x}
                  y={ySupported}
                  width={barWidth}
                  height={Math.max(hSupported, 2)}
                  fill="#38bdf8"
                  rx="3"
                  className="transition-all duration-300"
                />

                {/* End of Life segment (Purple) */}
                <rect
                  x={x}
                  y={yEol}
                  width={barWidth}
                  height={Math.max(hEol, 2)}
                  fill="#6366f1"
                  rx="3"
                  className="transition-all duration-300"
                />

                {/* End of Support segment (Orange) */}
                <rect
                  x={x}
                  y={yEos}
                  width={barWidth}
                  height={Math.max(hEos, 2)}
                  fill="#f97316"
                  rx="3"
                  className="transition-all duration-300"
                />

                {/* X-axis label */}
                <text
                  x={x + barWidth / 2}
                  y={chartHeight + 30}
                  textAnchor="middle"
                  className="text-[12px] fill-[#64748b] font-medium font-sans"
                >
                  {item.period}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Floating Tooltip if bar hovered */}
        {hoveredIndex !== null && data[hoveredIndex] && (
          <div
            className="absolute -top-3 z-20 bg-[#0f172a] text-white text-[12px] px-3 py-2 rounded-lg shadow-lg pointer-events-none transition-all duration-150 border border-slate-700"
            style={{ left: `${Math.min(75 + hoveredIndex * 22, 70)}%` }}
          >
            <div className="font-semibold text-slate-200 border-b border-slate-700 pb-1 mb-1.5">
              {data[hoveredIndex].period} ({data[hoveredIndex].supported + data[hoveredIndex].end_of_life + data[hoveredIndex].end_of_support} Total)
            </div>
            <div className="flex items-center justify-between gap-3 text-cyan-300">
              <span>Supported:</span>
              <span className="font-mono font-medium">{data[hoveredIndex].supported.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between gap-3 text-indigo-300">
              <span>End of Life:</span>
              <span className="font-mono font-medium">{data[hoveredIndex].end_of_life.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between gap-3 text-orange-400">
              <span>End of Support:</span>
              <span className="font-mono font-medium">{data[hoveredIndex].end_of_support.toLocaleString()}</span>
            </div>
          </div>
        )}
      </div>

      {/* Legend on Right side */}
      <div className="w-full md:w-44 flex flex-col gap-3 text-[13px] text-[#475569] font-medium pl-2">
        <div className="flex items-center gap-2.5">
          <span className="w-3.5 h-3.5 rounded-[3px] bg-[#38bdf8] shrink-0" />
          <span>Supported</span>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="w-3.5 h-3.5 rounded-[3px] bg-[#6366f1] shrink-0" />
          <span>End of Life</span>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="w-3.5 h-3.5 rounded-[3px] bg-[#f97316] shrink-0" />
          <span>End of Support</span>
        </div>
      </div>
    </div>
  );
}
