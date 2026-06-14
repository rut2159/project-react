import React from 'react';
import { Users, CheckCircle, Clock, AlertCircle } from 'lucide-react';

interface StatCard {
  label: string;
  value: string;
  icon: typeof Users;
  color: 'indigo' | 'emerald' | 'amber' | 'orange';
}

interface TeamOverviewProps {
  stats: StatCard[];
}

const colorStyleMap = {
  indigo: {
    background: 'from-indigo-500/10 to-indigo-500/5 border-indigo-500/20',
    iconBg: 'bg-indigo-500/20',
    iconColor: 'text-indigo-400',
  },
  emerald: {
    background: 'from-emerald-500/10 to-emerald-500/5 border-emerald-500/20',
    iconBg: 'bg-emerald-500/20',
    iconColor: 'text-emerald-400',
  },
  amber: {
    background: 'from-amber-500/10 to-amber-500/5 border-amber-500/20',
    iconBg: 'bg-amber-500/20',
    iconColor: 'text-amber-400',
  },
  orange: {
    background: 'from-orange-500/10 to-orange-500/5 border-orange-500/20',
    iconBg: 'bg-orange-500/20',
    iconColor: 'text-orange-400',
  },
} as const;

const TeamOverview = ({ stats }: TeamOverviewProps) => {
  const gridColumnsClass = stats.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4';

  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 ${gridColumnsClass} gap-4`}>
      {stats.map((stat) => {
        const Icon = stat.icon;
        const style = colorStyleMap[stat.color];

        return (
          <div
            key={stat.label}
            className={`rounded-2xl border bg-gradient-to-br ${style.background} p-6 shadow-lg hover:shadow-xl transition`}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-400 mb-1">{stat.label}</p>
                <p className="text-3xl font-bold text-white">{stat.value}</p>
              </div>
              <div className={`p-3 rounded-lg ${style.iconBg}`}>
                <Icon size={24} className={style.iconColor} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default TeamOverview;
