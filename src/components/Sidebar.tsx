import {
  LayoutDashboard, Users, Stethoscope, ScanLine, Activity, ClipboardPlus, FolderOpen, BarChart3, Settings as SettingsIcon,
  HeartPulse, PanelLeftClose, PanelLeftOpen,
} from 'lucide-react';

export type Route =
  | 'overview' | 'patients' | 'diagnosis' | 'imaging' | 'risk' | 'treatment' | 'records' | 'insights' | 'settings';

export const NAV_ITEMS: { id: Route; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'patients', label: 'Patient Management', icon: Users },
  { id: 'diagnosis', label: 'Disease Diagnosis', icon: Stethoscope },
  { id: 'imaging', label: 'Medical Image Analysis', icon: ScanLine },
  { id: 'risk', label: 'Prognosis & Risk Assessment', icon: Activity },
  { id: 'treatment', label: 'Treatment Planning', icon: ClipboardPlus },
  { id: 'records', label: 'Clinical Records', icon: FolderOpen },
  { id: 'insights', label: 'Healthcare Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: SettingsIcon },
];

/**
 * Fixed collapsible left sidebar with HealthCure branding and navigation.
 * Fully collapsible to icon rail on desktop; overlays as a drawer on mobile.
 */
export function Sidebar({
  route,
  onNavigate,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: {
  route: Route;
  onNavigate: (r: Route) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-navy-900/50 lg:hidden" onClick={onCloseMobile} />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-navy-900 text-slate-300 transition-all duration-200
          ${collapsed ? 'w-[72px]' : 'w-64'}
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Logo */}
        <div className="flex h-16 items-center gap-3 px-5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-500/15 ring-1 ring-teal-400/30">
            <HeartPulse className="h-5 w-5 text-teal-400" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-[15px] font-semibold tracking-tight text-white">HealthCure</p>
              <p className="truncate text-[11px] text-slate-400">Integrated ML Care Platform</p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="mt-4 flex-1 space-y-1 px-3" aria-label="Main navigation">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = route === id;
            return (
              <button
                key={id}
                onClick={() => { onNavigate(id); onCloseMobile(); }}
                title={collapsed ? label : undefined}
                aria-current={active ? 'page' : undefined}
                className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition
                  ${active
                    ? 'bg-teal-500/15 text-white ring-1 ring-teal-400/25'
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'}`}
              >
                <Icon className={`h-[18px] w-[18px] shrink-0 ${active ? 'text-teal-400' : ''}`} />
                {!collapsed && <span className="truncate">{label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Collapse control */}
        <div className="border-t border-white/10 p-3">
          <button
            onClick={onToggleCollapse}
            className="hidden w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-400 transition hover:bg-white/5 hover:text-slate-100 lg:flex"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen className="h-[18px] w-[18px]" /> : <PanelLeftClose className="h-[18px] w-[18px]" />}
            {!collapsed && 'Collapse'}
          </button>
          {!collapsed && (
            <p className="mt-2 px-3 text-[11px] leading-relaxed text-slate-500">
              Educational prototype. Not a diagnostic tool.
            </p>
          )}
        </div>
      </aside>
    </>
  );
}
