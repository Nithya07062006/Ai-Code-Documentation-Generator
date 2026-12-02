import React from 'react';
import {
  FileText,
  Zap,
  Bookmark,
  Users,
  Activity,
  FileCode,
  FolderGit2,
  TrendingUp,
  TrendingDown,
  Layers,
} from 'lucide-react';
import { cn } from '../../utils/cn';

const iconMap: Record<string, React.ElementType> = {
  FileText,
  Zap,
  Bookmark,
  Users,
  Activity,
  FileCode,
  FolderGit2,
  Layers,
};

export interface StatCardProps {
  title: string;
  value: string | number;
  change?: string;
  isPositive?: boolean;
  iconName: string;
  description?: string;
  variant?: 'blue' | 'violet' | 'emerald' | 'amber';
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  change,
  isPositive = true,
  iconName,
  description,
  variant = 'blue',
  className,
}) => {
  const IconComponent = iconMap[iconName] || FileText;

  const colorVariants = {
    blue: {
      iconBg: 'bg-brand-blue-500/10 text-brand-blue-500 border-brand-blue-500/20',
      badge: 'text-brand-blue-400 bg-brand-blue-500/10',
    },
    violet: {
      iconBg: 'bg-brand-violet-500/10 text-brand-violet-500 border-brand-violet-500/20',
      badge: 'text-brand-violet-400 bg-brand-violet-500/10',
    },
    emerald: {
      iconBg: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
      badge: 'text-emerald-400 bg-emerald-500/10',
    },
    amber: {
      iconBg: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
      badge: 'text-amber-400 bg-amber-500/10',
    },
  };

  const selectedTheme = colorVariants[variant] || colorVariants.blue;

  return (
    <div
      className={cn(
        'group relative overflow-hidden rounded-2xl p-5 transition-all duration-200',
        'bg-white dark:bg-dark-surface/90 border border-slate-200 dark:border-slate-800/80',
        'hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-lg dark:hover:shadow-black/40',
        className
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {title}
        </span>
        <div
          className={cn(
            'flex h-10 w-10 items-center justify-center rounded-xl border transition-transform duration-200 group-hover:scale-105',
            selectedTheme.iconBg
          )}
        >
          <IconComponent className="w-5 h-5" />
        </div>
      </div>

      <div className="mt-4 flex items-baseline gap-2">
        <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {value}
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/60 text-xs">
        {change && (
          <span
            className={cn(
              'inline-flex items-center gap-1 font-semibold',
              isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
            )}
          >
            {isPositive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
            {change}
          </span>
        )}
        {description && (
          <span className="text-slate-400 dark:text-slate-500 truncate max-w-[150px]">
            {description}
          </span>
        )}
      </div>
    </div>
  );
};

