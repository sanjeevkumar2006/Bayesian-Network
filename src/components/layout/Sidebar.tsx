import React from 'react';
import {
  LayoutDashboard,
  Network,
  TableProperties,
  Calculator,
  Eye,
  BarChart3,
  GitCompare,
  GitBranch,
  BookOpen,
  HelpCircle,
  FileText,
  Settings,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ExternalLink,
} from 'lucide-react';

export type ActiveTab =
  | 'dashboard'
  | 'builder'
  | 'cpt'
  | 'inference'
  | 'evidence'
  | 'probability'
  | 'scenarios'
  | 'network-analysis'
  | 'learning'
  | 'quiz'
  | 'reports'
  | 'settings';

interface SidebarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onOpenLanding: () => void;
}

interface NavItem {
  id: ActiveTab;
  label: string;
  icon: React.ElementType;
  badge?: string;
  category?: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'builder', label: 'Network Builder', icon: Network, badge: 'Core' },
  { id: 'cpt', label: 'CPT Editor', icon: TableProperties },
  { id: 'inference', label: 'Bayesian Inference', icon: Calculator },
  { id: 'evidence', label: 'Evidence Manager', icon: Eye },
  { id: 'probability', label: 'Probability Analysis', icon: BarChart3 },
  { id: 'scenarios', label: 'Scenario Simulator', icon: GitCompare },
  { id: 'network-analysis', label: 'Network Analysis', icon: GitBranch },
  { id: 'learning', label: 'Learning Center', icon: BookOpen },
  { id: 'quiz', label: 'Quiz & Practice', icon: HelpCircle },
  { id: 'reports', label: 'Reports & Export', icon: FileText },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  collapsed,
  onToggleCollapse,
  onOpenLanding,
}) => {
  return (
    <aside
      className={`fixed top-0 left-0 z-30 h-screen transition-all duration-300 flex flex-col border-r ${
        collapsed ? 'w-20' : 'w-64'
      } bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm`}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200 dark:border-slate-800">
        {!collapsed && (
          <div
            onClick={onOpenLanding}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
              <Network className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-base tracking-tight bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Bayesian-Net
              </span>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium tracking-wider uppercase">
                Probabilistic AI
              </p>
            </div>
          </div>
        )}

        {collapsed && (
          <div
            onClick={onOpenLanding}
            className="w-10 h-10 mx-auto rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20 cursor-pointer hover:scale-105 transition-transform"
            title="Bayesian Network Home"
          >
            <Network className="w-5 h-5" />
          </div>
        )}

        <button
          onClick={onToggleCollapse}
          className="hidden md:flex p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                isActive
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-indigo-500/25'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/80'
              }`}
              title={collapsed ? item.label : undefined}
            >
              <Icon
                className={`w-5 h-5 shrink-0 transition-transform ${
                  isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400 group-hover:scale-110'
                }`}
              />

              {!collapsed && (
                <span className="flex-1 text-left truncate">{item.label}</span>
              )}

              {!collapsed && item.badge && (
                <span
                  className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full uppercase tracking-wider ${
                    isActive
                      ? 'bg-white/25 text-white'
                      : 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Footer Info / Landing page quick link */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800">
        {!collapsed ? (
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/40 dark:to-purple-950/40 p-3 rounded-xl border border-indigo-100 dark:border-indigo-900/50">
            <div className="flex items-center gap-2 mb-1.5">
              <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Landing Page
              </span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-tight mb-2">
              View platform overview, real-world case studies & guides.
            </p>
            <button
              onClick={onOpenLanding}
              className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-sm"
            >
              <span>Visit Landing</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <button
            onClick={onOpenLanding}
            className="w-full p-2.5 rounded-xl text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center"
            title="Landing Page"
          >
            <Sparkles className="w-5 h-5" />
          </button>
        )}
      </div>
    </aside>
  );
};
