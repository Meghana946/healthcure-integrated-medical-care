import { useState } from 'react';
import { Save, Check, HeartPulse, Database, ShieldCheck } from 'lucide-react';
import { PageHeader, Toast } from '@/components/ui';

const PREF_KEY = 'healthcure.prefs';

interface Prefs {
  clinicianName: string;
  email: string;
  specialty: string;
  darkCharts: boolean;
  emailSummaries: boolean;
}

const DEFAULT_PREFS: Prefs = {
  clinicianName: 'Dr. Rowan',
  email: 'dr.rowan@example.com',
  specialty: 'General Medicine',
  darkCharts: false,
  emailSummaries: true,
};

function loadPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(PREF_KEY);
    return raw ? { ...DEFAULT_PREFS, ...JSON.parse(raw) } : DEFAULT_PREFS;
  } catch {
    return DEFAULT_PREFS;
  }
}

/** Settings: demo profile, preferences and application information. */
export function Settings() {
  const [prefs, setPrefs] = useState<Prefs>(loadPrefs);
  const [errors, setErrors] = useState<Partial<Record<keyof Prefs, string>>>({});
  const [saved, setSaved] = useState(false);
  const [toast, setToast] = useState<{ message: string; variant: 'success' | 'error' } | null>(null);

  function set<K extends keyof Prefs>(key: K, value: Prefs[K]) {
    setPrefs((p) => ({ ...p, [key]: value }));
    setSaved(false);
  }

  function save() {
    const e: Partial<Record<keyof Prefs, string>> = {};
    if (!prefs.clinicianName.trim()) e.clinicianName = 'Name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(prefs.email)) e.email = 'Enter a valid email address.';
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    localStorage.setItem(PREF_KEY, JSON.stringify(prefs));
    setSaved(true);
    setToast({ message: 'Settings saved.', variant: 'success' });
    setTimeout(() => setToast(null), 3500);
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Settings" subtitle="Demo profile, display preferences and application information." />

      <div className="hc-card p-6 sm:p-8">
        <h2 className="text-sm font-semibold text-slate-800">Profile</h2>
        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="hc-label" htmlFor="st-name">Clinician name</label>
              <input id="st-name" value={prefs.clinicianName} onChange={(e) => set('clinicianName', e.target.value)}
                className={`hc-input ${errors.clinicianName ? 'border-red-400' : ''}`} />
              {errors.clinicianName && <p className="mt-1 text-xs text-red-600">{errors.clinicianName}</p>}
            </div>
            <div>
              <label className="hc-label" htmlFor="st-email">Email</label>
              <input id="st-email" type="email" value={prefs.email} onChange={(e) => set('email', e.target.value)}
                className={`hc-input ${errors.email ? 'border-red-400' : ''}`} />
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
            </div>
          </div>
          <div>
            <label className="hc-label" htmlFor="st-spec">Specialty</label>
            <select id="st-spec" value={prefs.specialty} onChange={(e) => set('specialty', e.target.value)} className="hc-input">
              {['General Medicine', 'Internal Medicine', 'Family Medicine', 'Cardiology', ' Pediatrics'].map((s) => (
                <option key={s}>{s.trim()}</option>
              ))}
            </select>
          </div>
        </div>

        <h2 className="mt-8 text-sm font-semibold text-slate-800">Preferences</h2>
        <div className="mt-4 space-y-2.5">
          <Toggle label="Use darker chart palette" checked={prefs.darkCharts} onChange={(v) => set('darkCharts', v)} />
          <Toggle label="Weekly email summaries (demo only)" checked={prefs.emailSummaries} onChange={(v) => set('emailSummaries', v)} />
        </div>

        <button onClick={save} className="hc-btn-primary mt-6">
          {saved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
          {saved ? 'Saved' : 'Save Settings'}
        </button>
      </div>

      <div className="hc-card mt-5 p-6 sm:p-8">
        <h2 className="text-sm font-semibold text-slate-800">Application Information</h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex items-center gap-3">
            <HeartPulse className="h-4 w-4 text-teal-600" />
            <div>
              <dt className="font-medium text-slate-800">HealthCure v1.0 (Demo)</dt>
              <dd className="text-xs text-slate-500">An Integrated Machine Learning Solution for Comprehensive Medical Care — academic internship prototype.</dd>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Database className="h-4 w-4 text-teal-600" />
            <div>
              <dt className="font-medium text-slate-800">Storage</dt>
              <dd className="text-xs text-slate-500">All records persist locally in your browser for demonstration purposes.</dd>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-4 w-4 text-teal-600" />
            <div>
              <dt className="font-medium text-slate-800">Medical disclaimer</dt>
              <dd className="text-xs text-slate-500">This application is an educational prototype. It does not provide medical diagnosis, does not claim clinical accuracy, and is not a substitute for professional medical advice.</dd>
            </div>
          </div>
        </dl>
      </div>

      {toast && <Toast message={toast.message} variant={toast.variant} onClose={() => setToast(null)} />}
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm text-slate-700 transition hover:border-gray-300">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 rounded border-gray-300 text-teal-600 focus:ring-teal-500/40" />
      {label}
    </label>
  );
}
