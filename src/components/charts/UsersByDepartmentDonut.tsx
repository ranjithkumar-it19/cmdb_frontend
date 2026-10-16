import { useState } from 'react';
import type { DepartmentUserShare } from '../../types';

interface Props {
  data: DepartmentUserShare[];
}

export default function UsersByDepartmentDonut({ data }: Props) {
  const [hoveredDept, setHoveredDept] = useState<string | null>(null);

  const total = data.reduce((acc, curr) => acc + curr.percentage, 0);
  const size = 180;
  const strokeWidth = 24;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let accumulatedPercent = 0;

  return (
    <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-6">
      {/* Legend Column Left */}
      <div className="flex-1 space-y-2.5 w-full">
        {data.map((item) => (
          <div
            key={item.department}
            onMouseEnter={() => setHoveredDept(item.department)}
            onMouseLeave={() => setHoveredDept(null)}
            className={`flex items-center justify-between text-[13px] py-0.5 px-2 rounded-md transition-colors cursor-pointer ${
              hoveredDept === item.department ? 'bg-slate-100 font-semibold' : 'hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span
                className="w-3.5 h-3.5 rounded-[3px] shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-[#334155]">{item.department}</span>
            </div>
            <span className="text-[#64748b] font-mono text-[12px] font-medium">
              {item.percentage.toFixed(1)}%
            </span>
          </div>
        ))}
      </div>

      {/* Donut SVG Right */}
      <div className="relative shrink-0 flex items-center justify-center p-2">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="rotate-[-90deg] select-none"
        >
          {data.map((item) => {
            const strokeDasharray = `${(item.percentage / total) * circumference} ${circumference}`;
            const strokeDashoffset = -((accumulatedPercent / total) * circumference);
            accumulatedPercent += item.percentage;

            const isHovered = hoveredDept === item.department;

            return (
              <circle
                key={item.department}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="transparent"
                stroke={item.color}
                strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className="transition-all duration-200 cursor-pointer"
                onMouseEnter={() => setHoveredDept(item.department)}
                onMouseLeave={() => setHoveredDept(null)}
              />
            );
          })}
        </svg>

        {/* Center Hover Label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
          {hoveredDept ? (
            <div>
              <div className="text-[11px] text-slate-500 font-medium">
                {hoveredDept}
              </div>
              <div className="text-[16px] font-bold text-slate-800">
                {data.find((d) => d.department === hoveredDept)?.percentage.toFixed(1)}%
              </div>
            </div>
          ) : (
            <div className="text-[12px] text-slate-400 font-medium">
              Departments
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
