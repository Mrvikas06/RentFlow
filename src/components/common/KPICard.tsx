import React from 'react';
import { LucideIcon } from 'lucide-react';

interface KPICardProps {
  label: string;
  value: string | number;
  subValue?: string;
  icon: LucideIcon;
  variant?: 'default' | 'danger' | 'success' | 'warning' | 'primary';
  trend?: {
    value: string;
    isPositive?: boolean;
  };
}

export const KPICard: React.FC<KPICardProps> = ({
  label,
  value,
  subValue,
  icon: Icon,
  variant = 'default',
  trend,
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return {
          iconBg: 'bg-red-950/60 text-red-400 border border-red-800/40',
          border: 'border-l-4 border-l-[#830000]',
          valueColor: 'text-red-400',
        };
      case 'danger':
        return {
          iconBg: 'bg-rose-950/60 text-rose-400 border border-rose-800/40',
          border: 'border-l-4 border-l-rose-500',
          valueColor: 'text-rose-400',
        };
      case 'success':
        return {
          iconBg: 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/40',
          border: 'border-l-4 border-l-emerald-500',
          valueColor: 'text-emerald-400',
        };
      case 'warning':
        return {
          iconBg: 'bg-amber-950/60 text-amber-400 border border-amber-800/40',
          border: 'border-l-4 border-l-amber-500',
          valueColor: 'text-amber-400',
        };
      default:
        return {
          iconBg: 'bg-[#221f24] text-neutral-300 border border-[#2e2a32]',
          border: 'border-l-4 border-l-neutral-600',
          valueColor: 'text-white',
        };
    }
  };

  const vStyle = getVariantStyles();

  return (
    <div
      className={`bg-[#18161a] rounded-xl p-4 md:p-5 border border-[#28252a] shadow-xs hover:border-[#38333c] hover:shadow-md transition-all duration-200 flex flex-col justify-between ${vStyle.border}`}
    >
      <div className="flex items-center justify-between gap-3 mb-2">
        <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider line-clamp-1">
          {label}
        </span>
        <div className={`p-2 rounded-lg flex-shrink-0 ${vStyle.iconBg}`}>
          <Icon className="w-4 h-4 md:w-5 md:h-5" />
        </div>
      </div>

      <div>
        <div className={`text-xl md:text-2xl font-bold tracking-tight ${vStyle.valueColor}`}>
          {value}
        </div>

        {(subValue || trend) && (
          <div className="flex items-center gap-1.5 mt-1.5 text-xs text-neutral-400">
            {trend && (
              <span
                className={`font-semibold ${
                  trend.isPositive ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {trend.value}
              </span>
            )}
            {subValue && <span>{subValue}</span>}
          </div>
        )}
      </div>
    </div>
  );
};

