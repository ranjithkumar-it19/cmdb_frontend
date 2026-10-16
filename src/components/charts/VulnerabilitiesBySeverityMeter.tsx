import { useState } from 'react';

interface Props {
  data: Record<string, number>;
}

export default function VulnerabilitiesBySeverityMeter({ data }: Props) {
  const [hoveredTier, setHoveredTier] = useState<string | null>(null);

  const tiers = [
    { label: 'Critical', color: '#c2410c', count: data['Critical'] || 927 },
    { label: 'High', color: '#ea580c', count: data['High'] || 7299 },
    { label: 'Medium', color: '#94a3b8', count: data['Medium'] || 5349 },
    { label: 'Low', color: '#cbd5e1', count: data['Low'] || 388 },
    { label: 'None', color: '#e2e8f0', count: data['None'] || 1 },
  ];

  const maxVal = Math.max(...tiers.map((t) => t.count), 7500);

  return (
    <div className="w-full space-y-2">
      <div className="space-y-1.5">
        {tiers.map((tier) => {
          const widthPct = Math.max(Math.round((tier.count / maxVal) * 100), 2);
          const isHovered = hoveredTier === tier.label;

          return (
            <div
              key={tier.label}
              onMouseEnter={() => setHoveredTier(tier.label)}
              onMouseLeave={() => setHoveredTier(null)}
              className={`relative flex items-center justify-between text-[13px] px-3 py-1.5 rounded-md transition-all cursor-pointer ${
                isHovered ? 'bg-slate-100 font-semibold' : 'hover:bg-slate-50'
              }`}
            >
              <div
                className="absolute left-0 top-0 bottom-0 rounded-md opacity-90 transition-all duration-300"
                style={{
                  width: `${widthPct}%`,
                  backgroundColor: tier.color,
                }}
              />
              <span className={`relative z-10 font-medium ${tier.label === 'Critical' || tier.label === 'High' ? 'text-white' : 'text-slate-800'}`}>
                {tier.label}
              </span>
              <span className={`relative z-10 font-mono text-[12px] font-semibold ${tier.label === 'Critical' || tier.label === 'High' ? 'text-white' : 'text-slate-700'}`}>
                {tier.count.toLocaleString()}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
