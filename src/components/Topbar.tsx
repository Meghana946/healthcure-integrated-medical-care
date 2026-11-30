import { useState } from 'react';
import { Bell, Menu, Search, ChevronRight } from 'lucide-react';
import type { Route } from '@/components/Sidebar';

const CRUMBS: Record<Route, string> = {
  overview: 'Overview',
  patients: 'Patient Management',
  diagnosis: 'Disease Diagnosis',
  imaging: 'Medical Image Analysis',
  risk: 'Prognosis & Risk Assessment',
  treatment: 'Treatment Planning',
  records: 'Clinical Records',
  insights: 'Healthcare Analytics',
  settings: 'Settings',
};

const NOTIFICATIONS = [
  { id: 1, title: 'New assessment completed', detail: 'A symptom assessment was recorded for Grace Nwosu.', time: '2h ago' },
  { id: 2, title: 'Weekly summary ready', detail: 'Assessment activity increased 12% versus last week.', time: '6h ago' },
  { id: 3, title: 'Report generated', detail: 'Risk prediction report REC-3007 is available in Health Records.', time: '1d ago' },
];

/**
 * Top navigation bar: mobile menu, global search, notifications popover,
 * and breadcrumb showing the current section.
 */
export function Topbar({
  route,
  onNavigate,
  searchQuery,
  onSearch,
  onOpenMobileNav,
}: {
  route: Route;
  onNavigate: (r: Route) => void;
  searchQuery: string;
  onSearch: (q: string) => void;
  onOpenMobileNav: () => void;
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [notif, setNotif] = useState(NOTIFICATIONS);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-gray-200 bg-white/90 px-4 backdrop-blur sm:px-6">
      <button
        onClick={onOpenMobileNav}
        className="rounded-lg p-2 text-slate-500 hover:bg-gray-100 lg:hidden"
        aria-label="Open navigation"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Breadcrumb */}
      <nav className="hidden items-center gap-1.5 text-sm md:flex" aria-label="Breadcrumb">
        <span className="text-slate-400">HealthCure</span>
        <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
        <span className="font-medium text-slate-700">{CRUMBS[route]}</span>
      </nav>

      <div className="ml-auto flex flex-1 items-center justify-end gap-2 md:gap-3">
        {/* Search */}
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            value={searchQuery}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search patients…"
            aria-label="Search patients"
            className="hc-input pl-9"
          />
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setNotifOpen((o) => !o)}
            className="relative rounded-lg p-2 text-slate-500 transition hover:bg-gray-100"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-teal-500 ring-2 ring-white" />
          </button>
          {notifOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
              <div className="absolute right-0 z-50 mt-2 w-80 rounded-xl border border-gray-200 bg-white shadow-card-hover">
                <div className="border-b border-gray-100 px-4 py-3">
                  <p className="text-sm font-semibold text-slate-800">Notifications</p>
                </div>
                <ul className="divide-y divide-gray-100">
                  {notif.map((n) => (
                    <li key={n.id} className="px-4 py-3 hover:bg-gray-50">
                      <p className="text-sm font-medium text-slate-800">{n.title}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{n.detail}</p>
                      <p className="mt-1 text-[11px] text-slate-400">{n.time}</p>
                    </li>
                  ))}
                </ul>
                {notif.length === 0 && (
                  <p className="px-4 py-6 text-center text-xs text-slate-400">You're all caught up.</p>
                )}
              </div>
            </>
          )}
        </div>

        {/* Profile */}
        <button
          onClick={() => onNavigate('settings')}
          className="flex items-center gap-2.5 rounded-lg py-1 pl-1 pr-2 transition hover:bg-gray-100"
          aria-label="Open settings and profile"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-navy-800 text-xs font-semibold text-white">
            DR
          </div>
          <div className="hidden text-left sm:block">
            <p className="text-sm font-medium leading-tight text-slate-800">Dr. Rowan</p>
            <p className="text-[11px] leading-tight text-slate-400">Demo clinician</p>
          </div>
        </button>
      </div>
    </header>
  );
}
