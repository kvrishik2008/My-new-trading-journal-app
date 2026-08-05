import React from 'react';
import {
  LayoutDashboard,
  PenTool,
  Activity,
  BarChart3,
  Trash2,
  CloudUpload
} from 'lucide-react';
import { ViewMode } from '../types';

interface NavigationRailProps {
  activeView: ViewMode;
  onNavigate: (view: ViewMode) => void;
  binCount: number;
}

export const NavigationRail: React.FC<NavigationRailProps> = ({
  activeView,
  onNavigate,
  binCount,
}) => {
  const navItems: { id: ViewMode; label: string; icon: React.FC<{ className?: string }>; badge?: number }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'journal_form', label: 'Log Trade', icon: PenTool },
    { id: 'activity_feed', label: 'Activity Feed', icon: Activity },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'trash_bin', label: '15-Day Bin', icon: Trash2, badge: binCount },
    { id: 'cloud_settings', label: 'Cloud Sync', icon: CloudUpload },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 md:relative md:w-20 md:min-h-[calc(100vh-4rem)] border-t md:border-t-0 md:border-r backdrop-blur-lg transition-colors bg-[var(--color-surface)] border-[var(--color-outline-variant)] text-[var(--color-on-surface)] flex md:flex-col justify-around md:justify-start items-center py-2 md:py-6 md:space-y-6">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeView === item.id;

        return (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`relative flex flex-col items-center justify-center py-1 px-3 md:py-2.5 md:px-2 rounded-2xl w-16 md:w-16 transition-all duration-200 group ${
              isActive
                ? 'bg-[var(--color-primary-container)] text-[var(--color-on-primary-container)] font-bold'
                : 'text-[var(--color-on-surface-variant)] hover:bg-[var(--color-surface-container-high)]'
            }`}
          >
            <div className={`p-1.5 rounded-full transition-transform group-hover:scale-110 ${isActive ? 'bg-[var(--color-primary)] text-[var(--color-on-primary)]' : ''}`}>
              <Icon className="w-5 h-5" />
            </div>
            <span className="text-[10px] tracking-tight mt-1 text-center truncate max-w-full">
              {item.label}
            </span>

            {/* Badge for Bin count or alerts */}
            {typeof item.badge === 'number' && item.badge > 0 && (
              <span className="absolute top-1 right-2 w-4 h-4 rounded-full text-[9px] font-bold flex items-center justify-center bg-rose-600 text-white shadow-xs">
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
};
