import { useEffect, useState } from 'react';
import { Sidebar, type Route } from '@/components/Sidebar';
import { Topbar } from '@/components/Topbar';
import { Overview } from '@/pages/Overview';
import { Patients } from '@/pages/Patients';
import { Diagnosis } from '@/pages/Diagnosis';
import { Imaging } from '@/pages/Imaging';
import { RiskPrediction } from '@/pages/RiskPrediction';
import { TreatmentPlanning } from '@/pages/TreatmentPlanning';
import { Records } from '@/pages/Records';
import { Insights } from '@/pages/Insights';
import { Settings } from '@/pages/Settings';
import { ensureSeeded } from '@/lib/store';

const COLLAPSE_KEY = 'healthcure.sidebarCollapsed';

/**
 * Application shell: fixed collapsible sidebar + topbar + routed content.
 * Routing is a lightweight state switch so the whole demo works without
 * an external router dependency.
 */
export default function App() {
  const [route, setRoute] = useState<Route>('overview');
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSE_KEY) === '1');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    ensureSeeded();
  }, []);

  function navigate(r: Route) {
    setRoute(r);
    window.scrollTo({ top: 0 });
  }

  function toggleCollapse() {
    setCollapsed((c) => {
      localStorage.setItem(COLLAPSE_KEY, c ? '0' : '1');
      return !c;
    });
  }

  return (
    <div className="min-h-screen">
      <Sidebar
        route={route}
        onNavigate={navigate}
        collapsed={collapsed}
        onToggleCollapse={toggleCollapse}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className={`flex min-h-screen flex-col transition-all duration-200 ${collapsed ? 'lg:pl-[72px]' : 'lg:pl-64'}`}>
        <Topbar
          route={route}
          onNavigate={navigate}
          searchQuery={searchQuery}
          onSearch={setSearchQuery}
          onOpenMobileNav={() => setMobileOpen(true)}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {route === 'overview' && <Overview onNavigate={navigate} />}
          {route === 'patients' && <Patients searchQuery={searchQuery} onSearched={() => setSearchQuery('')} />}
          {route === 'diagnosis' && <Diagnosis />}
          {route === 'imaging' && <Imaging />}
          {route === 'risk' && <RiskPrediction />}
          {route === 'treatment' && <TreatmentPlanning />}
          {route === 'records' && <Records searchQuery={searchQuery} onSearched={() => setSearchQuery('')} />}
          {route === 'insights' && <Insights />}
          {route === 'settings' && <Settings />}
        </main>

        <footer className="border-t border-gray-200 px-4 py-4 text-center text-xs text-slate-400 sm:px-6">
          HealthCure — educational prototype demonstrating ML-inspired healthcare workflows.
          Not for clinical use.
        </footer>
      </div>
    </div>
  );
}
