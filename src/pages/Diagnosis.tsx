import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, RotateCcw, BrainCircuit, TriangleAlert } from 'lucide-react';
import type { DiagnosisInput, DiagnosisResult, Gender, Patient } from '@/types';
import { assessDiagnosis } from '@/lib/prediction';
import { delay, getPatients, logAssessmentAndRecord } from '@/lib/store';
import { DisclaimerBanner, LoadingState, PageHeader, RiskBadge } from '@/components/ui';

const SYMPTOMS = [
  'Fever', 'Persistent cough', 'Shortness of breath', 'Chest pain', 'Headache',
  'Fatigue', 'Sore throat', 'Nausea', 'Abdominal pain', 'Dizziness',
  'Muscle aches', 'Loss of appetite',
];

const DURATIONS: DiagnosisInput['duration'][] = ['Under 3 days', '3–7 days', '1–2 weeks', '2–4 weeks', 'Over a month'];

const STEPS = ['Patient', 'Symptoms', 'Duration & Severity', 'Review'];

/**
 * AI-assisted Disease Diagnosis module. The multi-step form collects patient
 * inputs; the "analysis" is a transparent demonstration run against
 * lib/prediction.ts — outputs are illustrative differentials, never a
 * diagnosis, and are labelled as such throughout.
 */
export function Diagnosis() {
  const [step, setStep] = useState(0);
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<Gender | ''>('');
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [duration, setDuration] = useState<DiagnosisInput['duration'] | ''>('');
  const [severity, setSeverity] = useState(3);
  const [notes, setNotes] = useState('');
  const [patientId, setPatientId] = useState('');
  const [patients, setPatients] = useState<Patient[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<DiagnosisResult | null>(null);

  useEffect(() => {
    setPatients(getPatients());
  }, []);

  function validateStep(s: number): boolean {
    const e: Record<string, string> = {};
    if (s === 0) {
      const a = Number(age);
      if (!age || Number.isNaN(a) || a < 0 || a > 120 || !Number.isInteger(a)) e.age = 'Enter a whole age between 0 and 120.';
      if (!gender) e.gender = 'Select a gender.';
    }
    if (s === 1 && symptoms.length === 0) e.symptoms = 'Select at least one symptom.';
    if (s === 2 && !duration) e.duration = 'Select a duration.';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function next() {
    if (validateStep(step)) setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  async function submit() {
    setSubmitting(true);
    await delay(1100);
    const input: DiagnosisInput = {
      age: Number(age),
      gender: gender as Gender,
      symptoms,
      duration: duration as DiagnosisInput['duration'],
      severity: severity as DiagnosisInput['severity'],
      notes: notes.trim() || undefined,
    };
    const res = assessDiagnosis(input);
    const patient = patients.find((p) => p.id === patientId);
    logAssessmentAndRecord(
      {
        patientId: patient?.id ?? 'HC-1001',
        patientName: patient?.name ?? 'Amelia Hartwell',
        type: 'Disease Diagnosis',
        result: res.headline,
        category: res.urgency,
      },
      'Diagnostic assessment report',
      `Top illustrative match: ${res.differentials[0]?.name ?? 'non-specific'} (${res.differentials[0]?.confidence ?? 0}% similarity).`,
    );
    setResult(res);
    setSubmitting(false);
  }

  function reset() {
    setStep(0); setAge(''); setGender(''); setSymptoms([]); setDuration('');
    setSeverity(3); setNotes(''); setErrors({}); setResult(null); setPatientId('');
  }

  if (submitting) return <LoadingState label="Running demonstration diagnostic model…" />;

  if (result) return <DiagnosisResultView result={result} onReset={reset} />;

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="AI-Assisted Disease Diagnosis"
        subtitle="Demonstration decision-support walkthrough using transparent rule-based logic."
      />
      <div className="mb-6"><DisclaimerBanner /></div>

      {/* Stepper */}
      <ol className="mb-6 flex items-center gap-2">
        {STEPS.map((label, i) => (
          <li key={label} className="flex flex-1 items-center gap-2">
            <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition
              ${i < step ? 'bg-teal-600 text-white' : i === step ? 'bg-navy-900 text-white' : 'bg-gray-100 text-slate-400'}`}>
              {i < step ? <Check className="h-3.5 w-3.5" /> : i + 1}
            </div>
            <span className={`hidden text-xs font-medium sm:block ${i === step ? 'text-slate-800' : 'text-slate-400'}`}>{label}</span>
            {i < STEPS.length - 1 && <div className={`h-px flex-1 ${i < step ? 'bg-teal-500' : 'bg-gray-200'}`} />}
          </li>
        ))}
      </ol>

      <div className="hc-card p-6 sm:p-8">
        {step === 0 && (
          <div className="space-y-5">
            <StepTitle icon={BrainCircuit} title="Who is this assessment for?" />
            <div>
              <label className="hc-label" htmlFor="dg-patient">Link to patient (optional)</label>
              <select id="dg-patient" value={patientId} onChange={(e) => setPatientId(e.target.value)} className="hc-input">
                <option value="">Not linked</option>
                {patients.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.id})</option>)}
              </select>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="hc-label" htmlFor="dg-age">Age</label>
                <input id="dg-age" type="number" value={age} onChange={(e) => setAge(e.target.value)} placeholder="e.g. 34"
                  className={`hc-input ${errors.age ? 'border-red-400' : ''}`} />
                {errors.age && <p className="mt-1 text-xs text-red-600">{errors.age}</p>}
              </div>
              <div>
                <label className="hc-label" htmlFor="dg-gender">Gender</label>
                <select id="dg-gender" value={gender} onChange={(e) => setGender(e.target.value as Gender)} className={`hc-input ${errors.gender ? 'border-red-400' : ''}`}>
                  <option value="">Select…</option>
                  <option>Male</option><option>Female</option><option>Other</option>
                </select>
                {errors.gender && <p className="mt-1 text-xs text-red-600">{errors.gender}</p>}
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div>
            <StepTitle icon={BrainCircuit} title="Which symptoms are present?" />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {SYMPTOMS.map((s) => {
                const checked = symptoms.includes(s);
                return (
                  <label key={s} className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-2.5 text-sm transition
                    ${checked ? 'border-teal-400 bg-teal-50/60 text-teal-800' : 'border-gray-200 text-slate-700 hover:border-gray-300'}`}>
                    <input type="checkbox" checked={checked} onChange={() =>
                      setSymptoms((prev) => (checked ? prev.filter((x) => x !== s) : [...prev, s]))
                    } className="h-4 w-4 rounded border-gray-300 text-teal-600 focus:ring-teal-500/40" />
                    {s}
                  </label>
                );
              })}
            </div>
            {errors.symptoms && <p className="mt-2 text-xs text-red-600">{errors.symptoms}</p>}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <StepTitle icon={BrainCircuit} title="How long and how severe?" />
            <div>
              <label className="hc-label">Symptom duration</label>
              <div className="flex flex-wrap gap-2">
                {DURATIONS.map((d) => (
                  <button key={d} type="button" onClick={() => setDuration(d)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                      duration === d ? 'bg-navy-900 text-white' : 'bg-gray-100 text-slate-600 hover:bg-gray-200'}`}>
                    {d}
                  </button>
                ))}
              </div>
              {errors.duration && <p className="mt-2 text-xs text-red-600">{errors.duration}</p>}
            </div>
            <div>
              <label className="hc-label" htmlFor="dg-sev">Severity: {severity}/5</label>
              <input id="dg-sev" type="range" min={1} max={5} value={severity} onChange={(e) => setSeverity(Number(e.target.value))}
                className="w-full accent-teal-600" />
              <div className="flex justify-between text-xs text-slate-400"><span>1 · Very mild</span><span>5 · Severe</span></div>
            </div>
            <div>
              <label className="hc-label" htmlFor="dg-notes">Additional notes (optional)</label>
              <textarea id="dg-notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={3}
                placeholder="Relevant history, exposures, medications…" className="hc-input resize-none" />
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <StepTitle icon={BrainCircuit} title="Review your entries" />
            <dl className="divide-y divide-gray-100 rounded-lg border border-gray-100">
              <ReviewRow label="Age" value={age} />
              <ReviewRow label="Gender" value={gender} />
              <ReviewRow label="Symptoms" value={symptoms.join(', ')} />
              <ReviewRow label="Duration" value={duration} />
              <ReviewRow label="Severity" value={`${severity}/5`} />
              <ReviewRow label="Notes" value={notes || '—'} />
            </dl>
          </div>
        )}

        <div className="mt-8 flex justify-between">
          <button type="button" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} className="hc-btn-secondary">
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          {step < STEPS.length - 1 ? (
            <button type="button" onClick={next} className="hc-btn-primary">Continue <ArrowRight className="h-4 w-4" /></button>
          ) : (
            <button type="button" onClick={submit} className="hc-btn-primary"><BrainCircuit className="h-4 w-4" /> Run Demonstration Analysis</button>
          )}
        </div>
      </div>
    </div>
  );
}

function StepTitle({ icon: Icon, title }: { icon: typeof BrainCircuit; title: string }) {
  return (
    <div className="mb-2 flex items-center gap-2">
      <Icon className="h-4 w-4 text-teal-600" />
      <h2 className="text-sm font-semibold text-slate-800">{title}</h2>
    </div>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-6 px-4 py-2.5 text-sm">
      <dt className="text-slate-500">{label}</dt>
      <dd className="text-right font-medium text-slate-800">{value}</dd>
    </div>
  );
}

/** Results view: ranked illustrative differentials, red flags and workup. */
function DiagnosisResultView({ result, onReset }: { result: DiagnosisResult; onReset: () => void }) {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Diagnostic Demonstration Output" subtitle="Illustrative decision support — reviewed outputs require professional confirmation." />
      <div className="mb-6"><DisclaimerBanner /></div>

      <div className="hc-card p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <RiskBadge category={result.urgency} />
          <h2 className="text-lg font-semibold text-slate-900">{result.headline}</h2>
        </div>

        <h3 className="mt-6 text-sm font-semibold text-slate-800">Illustrative differential matches</h3>
        <p className="text-xs text-slate-400">Demonstration similarity scores — not diagnostic confidence.</p>
        <ul className="mt-3 space-y-3">
          {result.differentials.map((d) => (
            <li key={d.name} className="rounded-lg border border-gray-100 bg-gray-50/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium text-slate-800">{d.name}</p>
                <span className="text-xs font-semibold text-teal-700">{d.confidence}% similarity</span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
                <div className="h-full rounded-full bg-teal-500 transition-all duration-700" style={{ width: `${d.confidence}%` }} />
              </div>
              <p className="mt-2 text-xs text-slate-500">{d.description}</p>
            </li>
          ))}
        </ul>

        {result.redFlags.length > 0 && (
          <>
            <h3 className="mt-6 flex items-center gap-2 text-sm font-semibold text-slate-800">
              <TriangleAlert className="h-4 w-4 text-amber-500" /> Demonstration red flags
            </h3>
            <ul className="mt-2 space-y-1.5">
              {result.redFlags.map((f, i) => (
                <li key={i} className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2 text-sm text-amber-800">{f}</li>
              ))}
            </ul>
          </>
        )}

        <h3 className="mt-6 text-sm font-semibold text-slate-800">Suggested demonstration workup</h3>
        <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-slate-600">
          {result.recommendedWorkup.map((s, i) => <li key={i}>{s}</li>)}
        </ul>

        <h3 className="mt-6 text-sm font-semibold text-slate-800">Factors considered (sample)</h3>
        <ul className="mt-2 space-y-1.5">
          {result.factors.map((f, i) => (
            <li key={i} className="rounded-lg bg-gray-50 px-3.5 py-2 text-sm text-slate-700">
              <span className="font-medium">{f.label}</span> — {f.detail}
            </li>
          ))}
        </ul>

        <div className="mt-8">
          <button onClick={onReset} className="hc-btn-primary"><RotateCcw className="h-4 w-4" /> New Analysis</button>
        </div>
      </div>
    </div>
  );
}
