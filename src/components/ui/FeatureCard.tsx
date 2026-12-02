import React from 'react';
import {
  BrainCircuit,
  Sparkles,
  Code2,
  Terminal,
  Layers,
  Users,
  LucideIcon,
} from 'lucide-react';
import { cn } from '../../utils/cn';

const iconMap: Record<string, LucideIcon> = {
  BrainCircuit,
  Sparkles,
  Code2,
  Terminal,
  Layers,
  Users,
};

export interface FeatureCardProps {
  title: string;
  description: string;
  iconName: string;
  badge?: string;
  className?: string;
}

export const FeatureCard: React.FC<FeatureCardProps> = ({
  title,
  description,
  iconName,
  badge,
  className,
}) => {
  const IconComponent = iconMap[iconName] || BrainCircuit;

  return (
    <div
      className={cn(
        'group relative flex flex-col justify-between overflow-hidden rounded-2xl p-6 transition-all duration-200',
        'bg-white dark:bg-dark-surface/80 border border-slate-200 dark:border-slate-800/80',
        'hover:border-brand-blue-500/50 dark:hover:border-brand-blue-500/40 hover:shadow-xl dark:hover:shadow-brand-blue-900/10',
        className
      )}
    >
      {/* Top row: Icon and optional badge */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand-blue-500/10 via-brand-violet-500/10 to-transparent border border-brand-blue-500/20 text-brand-blue-500 dark:text-brand-blue-400 group-hover:scale-110 group-hover:border-brand-blue-500/40 transition-all duration-200">
            <IconComponent className="w-6 h-6" />
          </div>
          {badge && (
            <span className="rounded-full bg-slate-100 dark:bg-slate-800/80 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700/60">
              {badge}
            </span>
          )}
        </div>

        {/* Content */}
        <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-brand-blue-600 dark:group-hover:text-brand-blue-400 transition-colors">
          {title}
        </h3>
        <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          {description}
        </p>
      </div>

      {/* Bottom subtle indicator line */}
      <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-xs text-slate-400">
        <span className="font-mono text-[11px] text-brand-blue-500/80">CodeDocs Core Engine</span>
        <span className="group-hover:translate-x-1 transition-transform text-brand-blue-500">→</span>
      </div>
    </div>
  );
};

