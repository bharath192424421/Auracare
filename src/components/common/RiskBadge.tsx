import React from 'react';
import { RiskLevel } from '../../types';
import { ShieldCheck, ShieldAlert, AlertTriangle } from 'lucide-react';

interface RiskBadgeProps {
  level: RiskLevel;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({ level, size = 'md', showIcon = true }) => {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs font-semibold rounded-md gap-1',
    md: 'px-2.5 py-1 text-xs font-semibold rounded-full gap-1.5',
    lg: 'px-3.5 py-1.5 text-sm font-bold rounded-full gap-2'
  };

  const config = {
    Low: {
      bg: 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800',
      dot: 'bg-emerald-500',
      icon: ShieldCheck
    },
    Moderate: {
      bg: 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800',
      dot: 'bg-amber-500',
      icon: AlertTriangle
    },
    Severe: {
      bg: 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800',
      dot: 'bg-rose-500',
      icon: ShieldAlert
    }
  };

  const current = config[level] || config.Low;
  const Icon = current.icon;

  return (
    <span className={`inline-flex items-center transition-colors ${sizeClasses[size]} ${current.bg}`}>
      {showIcon ? (
        <Icon className={size === 'sm' ? 'w-3 h-3' : size === 'lg' ? 'w-4 h-4' : 'w-3.5 h-3.5'} />
      ) : (
        <span className={`rounded-full ${current.dot} ${size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2'}`} />
      )}
      <span>{level} Risk</span>
    </span>
  );
};
