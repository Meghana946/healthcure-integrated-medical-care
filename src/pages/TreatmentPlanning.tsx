import { useEffect, useState } from 'react';
import { ClipboardPlus, Pill, CalendarDays, Plus, Trash2, TriangleAlert, Save } from 'lucide-react';
import type { TreatmentPlan, CarePlanSection, MedicationPlaceholder, FollowUpAppointment, Patient } from '@/types';
import { delay, ensureSeeded, getPlans, getPatients, upsertPlan, logAssessmentAndRecord } from '@/lib/store';
import { EmptyState, LoadingState, PageHeader, Toast } from '@/components/ui';

const STATUS_STYLES: Record<TreatmentPlan['status'], string> = {
  Draft: 'bg-gray-100 text-slate-600 ring-gray-500/20',
  Active: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  'Under Review': 'bg-amber-50 text-amber-700 ring-amber-600/25',
};

const SAMPLE_SECTIONS: Omit<CarePlanSection, 'id'>[] = [
  { title: 'Nutrition', status: 'Draft', description: 'Sample guidance: balanced meals, reduced sodium, portion control.' },
  { title: 'Physical Activity', status: 'Draft', description: 'Sample guidance: 30 minutes of moderate activity, most days.' },
  { title: 'Monitoring', status: 'Draft', description: 'Sample cadence: symptom log weekly; vitals at each visit.' },
  { title: 'Patient Education', status: 'Draft', description: 'Sample topics: condition overview, warning signs, self-care.' },
];

/**
 * Treatment Planning module. All care-plan content, medication entries and
 * follow-ups are editable placeholders — recommendations are illustrative
 * and require professional review before any real-world use.
 */
export function TreatmentPlanning() {
  const [loading, setLoading] = useState(true);
  const [plans, setPlans] = useState<TreatmentPlan[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [newPatientId, setNewPatientId] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [formError, setFormError] = useState('');
  const [toast, setToast] = useState<{ message: string; variant: 'success' | 'error' } | null>(null);

  useEffect(() => {
    ensureSeeded();
    (async () => {
      await delay(350);
      setPlans(getPlans());
      setPatients(getPatients());
      setLoading(false);
    })();
  }, []);

  const selected = plans.find((p) => p.id === selectedId) ?? null;

  function showToast(message: string, variant: 'success' | 'error' = 'success') {
    setToast({ message, variant });
    setTimeout(() => setToast(null), 3500);
  }

  function updateSelected(mutate: (plan: TreatmentPlan) => TreatmentPlan) {
    if (!selected) return;
    const updated = mutate(selected);
    setPlans((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    upsertPlan(updated);
  }

  function createPlan() {
    const patient = patients.find((p) => p.id === newPatientId);
    if (!newTitle.trim()) { setFormError('Give the plan a title.'); return; }
    if (!patient) { setFormError('Select a patient for the plan.'); return; }
    const plan: TreatmentPlan = {
      id: `PLAN-${Date.now()}`,
      patientId: patient.id,
      patientName: patient.name,
      title: newTitle.trim(),
      status: 'Draft',
      sections: SAMPLE_SECTIONS.map((s, i) => ({ ...s, id: `s${i + 1}` })),
      medications: [],
      followUps: [],
      createdAt: new Date().toISOString(),
    };
    const updated = [plan, ...plans];
    setPlans(updated);
    upsertPlan(plan);
    logAssessmentAndRecord(
      { patientId: plan.patientId, patientName: plan.patientName, type: 'Treatment Plan', result: 'Plan drafted for review', category: 'Moderate' },
      'Treatment plan summary',
      `Draft plan "${plan.title}" created with placeholder sections.`,
    );
    setCreating(false);
    setNewPatientId('');
    setNewTitle('');
    setFormError('');
    setSelectedId(plan.id);
    showToast(`Plan "${plan.title}" created as a draft.`);
  }

  if (loading) return <LoadingState label="Loading treatment plans…" />;

  return (
    <div>
      <PageHeader
        title="Treatment Planning"
        subtitle="Draft, review and organize illustrative care plans. All content is a placeholder requiring professional review."
        actions={
          <button onClick={() => { setCreating(true); setFormError(''); }} className="hc-btn-primary">
            <Plus className="h-4 w-4" /> New Care Plan
          </button>
        }
      />

      <div className="mb-5 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
        <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
        <p className="text-xs leading-relaxed text-amber-800">
          Every plan, medication entry and follow-up in this module is an illustrative placeholder for demonstration.
          Nothing here is a clinical recommendation; prescribing and care decisions require a licensed professional.
        </p>
      </div>

      {creating && (
        <div className="hc-card mb-5 p-5">
          <h2 className="text-sm font-semibold text-slate-800">Create Care Plan</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="hc-label" htmlFor="tp-patient">Patient</label>
              <select id="tp-patient" value={newPatientId} onChange={(e) => setNewPatientId(e.target.value)} className="hc-input">
                <option value="">Select a patient…</option>
                {patients.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.id})</option>)}
              </select>
            </div>
            <div>
              <label className="hc-label" htmlFor="tp-title">Plan title</label>
              <input id="tp-title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Hypertension management plan" className="hc-input" />
            </div>
          </div>
          {formError && <p className="mt-2 text-xs text-red-600">{formError}</p>}
          <div className="mt-4 flex gap-2">
            <button onClick={createPlan} className="hc-btn-primary"><ClipboardPlus className="h-4 w-4" /> Create Draft</button>
            <button onClick={() => setCreating(false)} className="hc-btn-secondary">Cancel</button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Plan list */}
        <div className="hc-card overflow-hidden lg:col-span-1">
          <div className="border-b border-gray-100 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-slate-800">Care Plans ({plans.length})</h2>
          </div>
          {plans.length === 0 ? (
            <EmptyState title="No care plans" description="Create a draft plan to organize sections, medications and follow-ups." />
          ) : (
            <ul className="divide-y divide-gray-50">
              {plans.map((p) => (
                <li key={p.id}>
                  <button
                    onClick={() => setSelectedId(p.id)}
                    className={`w-full px-5 py-3.5 text-left transition ${selectedId === p.id ? 'bg-teal-50/60' : 'hover:bg-gray-50'}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-medium text-slate-800">{p.title}</p>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${STATUS_STYLES[p.status]}`}>
                        {p.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">{p.patientName} · {p.patientId}</p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Plan detail */}
        <div className="lg:col-span-2">
          {selected ? (
            <div className="space-y-5">
              {/* Sections */}
              <div className="hc-card p-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-slate-800">Care Plan Sections</h2>
                  <button
                    onClick={() => updateSelected((pl) => ({ ...pl, sections: [...pl.sections, { id: `s${Date.now()}`, title: 'New Section', status: 'Draft', description: 'Sample guidance placeholder.' }] }))}
                    className="hc-btn-secondary !px-3 !py-1.5 text-xs"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Section
                  </button>
                </div>
                <div className="mt-4 space-y-3">
                  {selected.sections.map((s) => (
                    <div key={s.id} className="rounded-lg border border-gray-100 bg-gray-50/60 p-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          value={s.title}
                          onChange={(e) => updateSelected((pl) => ({ ...pl, sections: pl.sections.map((x) => x.id === s.id ? { ...x, title: e.target.value } : x) }))}
                          className="w-40 rounded border border-transparent bg-transparent px-1 py-0.5 text-sm font-semibold text-slate-800 hover:border-gray-300 focus:border-teal-400 focus:outline-none"
                          aria-label="Section title"
                        />
                        <select
                          value={s.status}
                          onChange={(e) => updateSelected((pl) => ({ ...pl, sections: pl.sections.map((x) => x.id === s.id ? { ...x, status: e.target.value as CarePlanSection['status'] } : x) }))}
                          className="rounded-full border-0 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-inset ring-gray-200"
                          aria-label="Section status"
                        >
                          <option>Draft</option><option>Active</option><option>Under Review</option>
                        </select>
                        <button
                          onClick={() => updateSelected((pl) => ({ ...pl, sections: pl.sections.filter((x) => x.id !== s.id) }))}
                          className="ml-auto rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                          aria-label={`Delete ${s.title}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <textarea
                        value={s.description}
                        rows={2}
                        onChange={(e) => updateSelected((pl) => ({ ...pl, sections: pl.sections.map((x) => x.id === s.id ? { ...x, description: e.target.value } : x) }))}
                        className="mt-2 w-full resize-none rounded border border-transparent bg-transparent px-1 py-0.5 text-sm text-slate-600 hover:border-gray-300 focus:border-teal-400 focus:outline-none"
                        aria-label="Section description"
                      />
                    </div>
                  ))}
                  {selected.sections.length === 0 && (
                    <p className="py-4 text-center text-xs text-slate-400">No sections yet — add one to start the plan.</p>
                  )}
                </div>
              </div>

              {/* Medications */}
              <div className="hc-card p-6">
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                    <Pill className="h-4 w-4 text-teal-600" /> Medication Placeholders
                  </h2>
                  <button
                    onClick={() => updateSelected((pl) => ({ ...pl, medications: [...pl.medications, { id: `m${Date.now()}`, name: '', dosage: '', frequency: '', notes: '' }] }))}
                    className="hc-btn-secondary !px-3 !py-1.5 text-xs"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Entry
                  </button>
                </div>
                <p className="mt-1 text-xs text-slate-400">Placeholder entries only — no real drug information or dosing guidance.</p>
                {selected.medications.length === 0 ? (
                  <p className="py-4 text-center text-xs text-slate-400">No medication placeholders in this plan.</p>
                ) : (
                  <div className="mt-3 space-y-3">
                    {selected.medications.map((m) => (
                      <div key={m.id} className="rounded-lg border border-gray-100 bg-gray-50/60 p-4">
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                          <input value={m.name} placeholder="Medication (placeholder)" aria-label="Medication name"
                            onChange={(e) => updateSelected((pl) => ({ ...pl, medications: pl.medications.map((x) => x.id === m.id ? { ...x, name: e.target.value } : x) }))}
                            className="hc-input !py-1.5 text-xs" />
                          <input value={m.dosage} placeholder="Dosage (placeholder)" aria-label="Dosage"
                            onChange={(e) => updateSelected((pl) => ({ ...pl, medications: pl.medications.map((x) => x.id === m.id ? { ...x, dosage: e.target.value } : x) }))}
                            className="hc-input !py-1.5 text-xs" />
                          <input value={m.frequency} placeholder="Frequency (placeholder)" aria-label="Frequency"
                            onChange={(e) => updateSelected((pl) => ({ ...pl, medications: pl.medications.map((x) => x.id === m.id ? { ...x, frequency: e.target.value } : x) }))}
                            className="hc-input !py-1.5 text-xs" />
                        </div>
                        <div className="mt-2 flex items-start gap-2">
                          <input value={m.notes} placeholder="Notes (placeholder)" aria-label="Notes"
                            onChange={(e) => updateSelected((pl) => ({ ...pl, medications: pl.medications.map((x) => x.id === m.id ? { ...x, notes: e.target.value } : x) }))}
                            className="hc-input !py-1.5 text-xs" />
                          <button
                            onClick={() => updateSelected((pl) => ({ ...pl, medications: pl.medications.filter((x) => x.id !== m.id) }))}
                            className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                            aria-label="Remove medication entry"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Follow-ups */}
              <div className="hc-card p-6">
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                    <CalendarDays className="h-4 w-4 text-teal-600" /> Follow-up Schedule
                  </h2>
                  <button
                    onClick={() => updateSelected((pl) => ({ ...pl, followUps: [...pl.followUps, { id: `f${Date.now()}`, patientId: pl.patientId, date: new Date().toISOString().slice(0, 10), purpose: 'Routine review' }] }))}
                    className="hc-btn-secondary !px-3 !py-1.5 text-xs"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Follow-up
                  </button>
                </div>
                {selected.followUps.length === 0 ? (
                  <p className="py-4 text-center text-xs text-slate-400">No follow-ups scheduled.</p>
                ) : (
                  <ul className="mt-3 divide-y divide-gray-50">
                    {selected.followUps.map((f) => (
                      <li key={f.id} className="flex flex-wrap items-center gap-3 py-2.5">
                        <input type="date" value={f.date} aria-label="Follow-up date"
                          onChange={(e) => updateSelected((pl) => ({ ...pl, followUps: pl.followUps.map((x) => x.id === f.id ? { ...x, date: e.target.value } : x) }))}
                          className="hc-input !w-auto !py-1.5 text-xs" />
                        <input value={f.purpose} aria-label="Follow-up purpose"
                          onChange={(e) => updateSelected((pl) => ({ ...pl, followUps: pl.followUps.map((x) => x.id === f.id ? { ...x, purpose: e.target.value } : x) }))}
                          className="hc-input !py-1.5 text-xs" />
                        <button
                          onClick={() => updateSelected((pl) => ({ ...pl, followUps: pl.followUps.filter((x) => x.id !== f.id) }))}
                          className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                          aria-label="Remove follow-up"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Plan status */}
              <div className="hc-card flex flex-wrap items-center justify-between gap-3 p-5">
                <div>
                  <h2 className="text-sm font-semibold text-slate-800">Plan status</h2>
                  <p className="text-xs text-slate-400">Move the plan through Draft → Under Review → Active.</p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={selected.status}
                    onChange={(e) => updateSelected((pl) => ({ ...pl, status: e.target.value as TreatmentPlan['status'] }))}
                    className="hc-input !w-auto"
                    aria-label="Plan status"
                  >
                    <option>Draft</option><option>Under Review</option><option>Active</option>
                  </select>
                  <button onClick={() => showToast('Plan changes saved locally.')} className="hc-btn-primary">
                    <Save className="h-4 w-4" /> Save
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="hc-card">
              <EmptyState
                title="Select a care plan"
                description="Choose a plan on the left, or create a new draft to see sections, medication placeholders and follow-ups."
                action={
                  <button onClick={() => { setCreating(true); setFormError(''); }} className="hc-btn-primary">
                    <Plus className="h-4 w-4" /> New Care Plan
                  </button>
                }
              />
            </div>
          )}
        </div>
      </div>

      {toast && <Toast message={toast.message} variant={toast.variant} onClose={() => setToast(null)} />}
    </div>
  );
}
