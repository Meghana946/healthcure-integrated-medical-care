import { useEffect, useMemo, useState } from 'react';
import { Plus, Search, Eye, Pencil, X, UserPlus, History } from 'lucide-react';
import type { Patient, Gender, Assessment } from '@/types';
import { delay, ensureSeeded, getAssessments, getPatients, savePatients } from '@/lib/store';
import { EmptyState, LoadingState, PageHeader, RiskBadge, Toast } from '@/components/ui';

type Mode = 'view' | 'edit' | 'add';

interface FormState {
  name: string; age: string; gender: Gender | ''; contact: string; email: string; registeredAt: string;
}

const EMPTY_FORM: FormState = { name: '', age: '', gender: '', contact: '', email: '', registeredAt: new Date().toISOString().slice(0, 10) };

/** Patient Management: searchable, filterable table with add / view / edit modals. */
export function Patients({ searchQuery, onSearched }: { searchQuery: string; onSearched: () => void }) {
  const [loading, setLoading] = useState(true);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [localSearch, setLocalSearch] = useState('');
  const [genderFilter, setGenderFilter] = useState<'All' | Gender>('All');
  const [mode, setMode] = useState<Mode | null>(null);
  const [selected, setSelected] = useState<Patient | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [toast, setToast] = useState<{ message: string; variant: 'success' | 'error' } | null>(null);

  useEffect(() => {
    ensureSeeded();
    (async () => {
      await delay(350);
      setPatients(getPatients());
      setAssessments(getAssessments());
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    if (searchQuery) setLocalSearch(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const filtered = useMemo(() => {
    const q = localSearch.trim().toLowerCase();
    return patients
      .filter((p) => (genderFilter === 'All' ? true : p.gender === genderFilter))
      .filter((p) => !q || p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q) || p.email.toLowerCase().includes(q));
  }, [patients, localSearch, genderFilter]);

  function openAdd() {
    setForm({ ...EMPTY_FORM, registeredAt: new Date().toISOString().slice(0, 10) });
    setErrors({});
    setMode('add');
  }

  function openEdit(p: Patient) {
    setForm({ name: p.name, age: String(p.age), gender: p.gender, contact: p.contact, email: p.email, registeredAt: p.registeredAt });
    setErrors({});
    setSelected(p);
    setMode('edit');
  }

  function openView(p: Patient) {
    setSelected(p);
    setMode('view');
  }

  function validate(): boolean {
    const e: Partial<Record<keyof FormState, string>> = {};
    if (!form.name.trim()) e.name = 'Name is required.';
    const age = Number(form.age);
    if (!form.age || Number.isNaN(age) || age < 0 || age > 120 || !Number.isInteger(age)) e.age = 'Enter a whole age between 0 and 120.';
    if (!form.gender) e.gender = 'Select a gender.';
    if (!form.contact.trim()) e.contact = 'Contact number is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email address.';
    if (!form.registeredAt) e.registeredAt = 'Registration date is required.';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit() {
    if (!validate()) return;
    if (mode === 'add') {
      const next: Patient = {
        id: nextPatientIdFor(patients),
        name: form.name.trim(),
        age: Number(form.age),
        gender: form.gender as Gender,
        contact: form.contact.trim(),
        email: form.email.trim(),
        registeredAt: form.registeredAt,
      };
      const updated = [next, ...patients];
      setPatients(updated);
      savePatients(updated);
      setToast({ message: `Patient ${next.name} added.`, variant: 'success' });
    } else if (mode === 'edit' && selected) {
      const updated = patients.map((p) =>
        p.id === selected.id
          ? { ...p, name: form.name.trim(), age: Number(form.age), gender: form.gender as Gender, contact: form.contact.trim(), email: form.email.trim(), registeredAt: form.registeredAt }
          : p,
      );
      setPatients(updated);
      savePatients(updated);
      setToast({ message: `Patient ${form.name.trim()} updated.`, variant: 'success' });
    }
    setMode(null);
    setSelected(null);
  }

  if (loading) return <LoadingState label="Loading patients…" />;

  return (
    <div>
      <PageHeader
        title="Patient Management"
        subtitle="Search, register and maintain fictional demo patient records."
        actions={
          <button onClick={openAdd} className="hc-btn-primary">
            <Plus className="h-4 w-4" /> Add Patient
          </button>
        }
      />

      <div className="hc-card overflow-hidden">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-gray-100 p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search by name, ID or email…"
              aria-label="Search patients"
              className="hc-input pl-9"
            />
          </div>
          <div className="flex items-center gap-1.5">
            {(['All', 'Male', 'Female', 'Other'] as const).map((g) => (
              <button
                key={g}
                onClick={() => setGenderFilter(g)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  genderFilter === g ? 'bg-navy-900 text-white' : 'bg-gray-100 text-slate-600 hover:bg-gray-200'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
          <span className="text-xs text-slate-400 sm:ml-auto">{filtered.length} of {patients.length} patients</span>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No patients found"
            description={localSearch || genderFilter !== 'All' ? 'Try adjusting the search or filters.' : 'Add your first demo patient to get started.'}
            action={
              <button onClick={openAdd} className="hc-btn-primary">
                <UserPlus className="h-4 w-4" /> Add Patient
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/60 text-xs uppercase tracking-wide text-slate-400">
                  <th className="px-5 py-3 font-medium">Patient ID</th>
                  <th className="px-5 py-3 font-medium">Name</th>
                  <th className="px-5 py-3 font-medium">Age</th>
                  <th className="px-5 py-3 font-medium">Gender</th>
                  <th className="hidden px-5 py-3 font-medium md:table-cell">Contact</th>
                  <th className="hidden px-5 py-3 font-medium lg:table-cell">Registered</th>
                  <th className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50/60">
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-500">{p.id}</td>
                    <td className="px-5 py-3.5 font-medium text-slate-800">{p.name}</td>
                    <td className="px-5 py-3.5 text-slate-600">{p.age}</td>
                    <td className="px-5 py-3.5 text-slate-600">{p.gender}</td>
                    <td className="hidden px-5 py-3.5 text-slate-600 md:table-cell">{p.contact}</td>
                    <td className="hidden px-5 py-3.5 text-slate-600 lg:table-cell">{p.registeredAt}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1.5">
                        <IconBtn label={`View ${p.name}`} onClick={() => openView(p)}><Eye className="h-4 w-4" /></IconBtn>
                        <IconBtn label={`Edit ${p.name}`} onClick={() => openEdit(p)}><Pencil className="h-4 w-4" /></IconBtn>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {mode && (
        <PatientModal
          mode={mode}
          patient={selected}
          history={mode === 'view' && selected ? assessments.filter((a) => a.patientId === selected.id) : []}
          form={form}
          errors={errors}
          onChange={(f) => setForm(f)}
          onClose={() => { setMode(null); setSelected(null); }}
          onSubmit={handleSubmit}
        />
      )}

      {toast && <Toast message={toast.message} variant={toast.variant} onClose={() => setToast(null)} />}
    </div>
  );
}

function IconBtn({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className="rounded-lg border border-gray-200 p-1.5 text-slate-500 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-600"
    >
      {children}
    </button>
  );
}

function nextPatientIdFor(patients: Patient[]): string {
  const nums = patients.map((p) => Number(p.id.replace('HC-', ''))).filter((n) => !Number.isNaN(n));
  return `HC-${(nums.length ? Math.max(...nums) : 1000) + 1}`;
}

function PatientModal({
  mode, patient, history, form, errors, onChange, onClose, onSubmit,
}: {
  mode: Mode;
  patient: Patient | null;
  history: Assessment[];
  form: FormState;
  errors: Partial<Record<keyof FormState, string>>;
  onChange: (f: FormState) => void;
  onClose: () => void;
  onSubmit: () => void;
}) {
  const readOnly = mode === 'view';
  const title = mode === 'add' ? 'Add Patient' : mode === 'edit' ? 'Edit Patient' : 'Patient Details';

  function field(key: keyof FormState, label: string, extra: { type?: string; placeholder?: string } = {}) {
    return (
      <div>
        <label className="hc-label" htmlFor={`f-${key}`}>{label}</label>
        <input
          id={`f-${key}`}
          type={extra.type ?? 'text'}
          placeholder={extra.placeholder}
          value={form[key]}
          disabled={readOnly}
          onChange={(e) => onChange({ ...form, [key]: e.target.value })}
          className={`hc-input ${errors[key] ? 'border-red-400 focus:border-red-400 focus:ring-red-400/20' : ''}`}
        />
        {errors[key] && <p className="mt-1 text-xs text-red-600">{errors[key]}</p>}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-navy-900/50" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg rounded-xl bg-white shadow-card-hover" role="dialog" aria-label={title}>
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-slate-800">{title}</h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-gray-100" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 px-5 py-5">
          {readOnly && patient && (
            <div className="mb-1 rounded-lg bg-gray-50 px-4 py-3 text-sm text-slate-600">
              Patient ID <span className="font-mono font-medium text-slate-800">{patient.id}</span>
            </div>
          )}
          {field('name', 'Full Name', { placeholder: 'e.g. Jordan Ellis' })}
          <div className="grid grid-cols-2 gap-4">
            {field('age', 'Age', { type: 'number' })}
            <div>
              <label className="hc-label" htmlFor="f-gender">Gender</label>
              <select
                id="f-gender"
                value={form.gender}
                disabled={readOnly}
                onChange={(e) => onChange({ ...form, gender: e.target.value as Gender })}
                className={`hc-input ${errors.gender ? 'border-red-400' : ''}`}
              >
                <option value="">Select…</option>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
              {errors.gender && <p className="mt-1 text-xs text-red-600">{errors.gender}</p>}
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {field('contact', 'Contact', { placeholder: '+1 555-0100' })}
            {field('registeredAt', 'Registration Date', { type: 'date' })}
          </div>
          {field('email', 'Email', { type: 'email', placeholder: 'name@example.com' })}

          {readOnly && patient && (
            <div className="border-t border-gray-100 pt-4">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                <History className="h-4 w-4 text-teal-600" /> Clinical History
              </h3>
              <p className="mt-1 text-xs text-slate-400">Fictional assessment activity for this patient.</p>
              {history.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-400">No assessments recorded for this patient yet.</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {history.map((a) => (
                    <li key={a.id} className="flex items-center justify-between gap-3 rounded-lg bg-gray-50 px-3.5 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-slate-700">{a.type}</p>
                        <p className="truncate text-[11px] text-slate-400">
                          {new Date(a.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} · {a.result}
                        </p>
                      </div>
                      <RiskBadge category={a.category} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-gray-100 px-5 py-4">
          <button onClick={onClose} className="hc-btn-secondary">Close</button>
          {!readOnly && (
            <button onClick={onSubmit} className="hc-btn-primary">
              {mode === 'add' ? 'Add Patient' : 'Save Changes'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
