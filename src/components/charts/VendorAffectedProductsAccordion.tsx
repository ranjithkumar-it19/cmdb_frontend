import { useState } from 'react';
import { ChevronRight, ChevronDown } from 'lucide-react';
import type { VendorProductCount } from '../../types';

interface Props {
  data: VendorProductCount[];
}

export default function VendorAffectedProductsAccordion({ data }: Props) {
  const [expandedVendor, setExpandedVendor] = useState<string | null>('Microsoft');

  return (
    <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-4 shadow-xs">
      <div className="flex items-center justify-between text-[13px] font-semibold text-slate-700 pb-2.5 border-b border-slate-100 mb-2">
        <span>Vendor &gt; Affected product</span>
        <span>Vulnerabilities</span>
      </div>

      <div className="space-y-1">
        {data.map((item) => {
          const isExpanded = expandedVendor === item.vendor;
          return (
            <div key={item.vendor} className="rounded-md overflow-hidden">
              <button
                type="button"
                onClick={() => setExpandedVendor(isExpanded ? null : item.vendor)}
                className={`w-full flex items-center justify-between px-2.5 py-2 text-[13px] rounded-md transition-colors text-left cursor-pointer ${
                  isExpanded ? 'bg-slate-50 font-semibold' : 'hover:bg-slate-50 font-medium'
                }`}
              >
                <div className="flex items-center gap-1.5 text-slate-800">
                  {isExpanded ? (
                    <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
                  )}
                  <span>{item.vendor}</span>
                </div>
                <span className="font-mono text-[12px] text-slate-600 font-semibold">
                  {item.count.toLocaleString()}
                </span>
              </button>

              {isExpanded && item.products?.length > 0 && (
                <div className="pl-7 pr-3 py-1 space-y-1 bg-slate-50/50 border-l-2 border-orange-400 my-1 rounded-r-md">
                  {item.products.map((p) => (
                    <div key={p.name} className="flex items-center justify-between text-[12px] py-1 text-slate-600">
                      <span>{p.name}</span>
                      <span className="font-mono font-medium text-slate-500">{p.count.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
