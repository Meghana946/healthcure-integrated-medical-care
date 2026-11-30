import { useEffect, useState } from 'react';
import { Activity, RotateCcw } from 'lucide-react';
import type { RiskPredictionInput, RiskPredictionResult, Patient } from '@/types';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { predictRisk } from '@/lib/prediction';
import { delay, getPatients, logAssessmentAndRecord } from '@/lib/store';
import { DisclaimerBanner, LoadingState, PageHeader, RiskBadge } from '@/components/ui';

interface FormState {
  patientId: string;
  age: string;
  bmi: string;
  systolicBP: string;
  diastolicBP: string;
  glucose: string;
  smoker: boolean;
  exercisesRegularly: boolean;
  familyHistory: boolean;
}

const INITIAL: FormState = {
  patientId: '', age: '', bmi: '', systolicBP: '', diastolicBP: '', glucose: '',
  smoker: false, exercisesRegularly: false, familyHistory: false,
};

/**
 * Prognosis & Risk Assessment page. Uses the isolated demo prediction logic
 * in lib/prediction.ts — the input/output contract is designed so a real
 * Python ML API can replace it later without UI changes.
 */
export function RiskPrediction() {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [loading, setLoading] = useState(true);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<RiskPredictionResult | null>(null);

  useEffect(() => {
    (async () => {
      await delay(300);
      setPatients(getPatients());
      setLoading(false);
    })();
  }, []);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function validate(): boolean {
    const e: Partial<Record<keyof FormState, string>> = {};
    const num = (v: string, min: number, max: number) => {
      const n = Number(v);
      return v !== '' && !Number.isNaN(n) && n >= min && n <= max ? n : null;
    };
    if (form.age !== '' && num(form.age, 0, 120) === null) e.age = 'Age must be 0–120.';
    else if (form.age === '') e.age = 'Age is required.';
    if (num(form.bmi, 10, 60) === null) e.bmi = 'BMI must be between 10 and 60.';
    const sys = num(form.systolicBP, 70, 250);
    const dia = num(form.diastolicBP, 40, 150);
    if (sys === null) e.systolicBP = 'Systolic must be 70–250.';
    if (dia === null) e.diastolicBP = 'Diastolic must be 40–150.';
    if (sys !== null && dia !== null && sys <= dia) e.diastolicBP = 'Diastolic must be lower than systolic.';
    if (num(form.glucose, 30, 600) === null) e.glucose = 'Glucose must be 30–600 mg/dL.';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function submit() {
    if (!validate()) return;
    setSubmitting(true);
    await delay(900);
    const input: RiskPredictionInput = {
      age: Number(form.age),
      bmi: Number(form.bmi),
      systolicBP: Number(form.systolicBP),
      diastolicBP: Number(form.diastolicBP),
      glucose: Number(form.glucose),
      smoker: form.smoker,
      exercisesRegularly: form.exercisesRegularly,
      familyHistory: form.familyHistory,
    };
    const res = predictRisk(input);
    const patient = patients.find((p) => p.id === form.patientId);
    logAssessmentAndRecord(
      {
        patientId: patient?.id ?? 'HC-1002',
        patientName: patient?.name ?? 'Daniel Okafor',
        type: 'Risk Prognosis',
        result: res.headline,
        category: res.category,
      },
      'Risk prognosis report',
      `Illustrative risk score ${res.score}/100 based on the submitted sample indicators.`,
    );
    setResult(res);
    setSubmitting(false);
  }

  if (loading) return <LoadingState label="Loading form…" />;
  if (submitting) return <LoadingState label="Running demonstration prediction…" />;

  if (result) return <PredictionResult result={result} onReset={() => { setResult(null); setForm(INITIAL); }} />;

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Prognosis & Risk Assessment"
        subtitle="Enter sample health indicators to see a clearly labelled demonstration prognosis."
      />
      <div className="mb-6"><DisclaimerBanner /></div>

      <form
        className="hc-card p-6 sm:p-8"
        onSubmit={(e) => { e.preventDefault(); submit(); }}
      >
        <div className="mb-6 flex items-center gap-2">
          <Activity className="h-4 w-4 text-teal-600" />
          <h2 className="text-sm font-semibold text-slate-800">Sample Health Indicators</h2>
        </div>

        <div className="space-y-5">
          <div>
            <label className="hc-label" htmlFor="rp-patient">Link to patient (optional)</label>
            <select id="rp-patient" value={form.patientId} onChange={(e) => set('patientId', e.target.value)} className="hc-input">
              <option value="">Not linked</option>
              {patients.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.id})</option>)}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <NumField id="rp-age" label="Age (years)" value={form.age} onChange={(v) => set('age', v)} error={errors.age} placeholder="e.g. 45" />
            <NumField id="rp-bmi" label="BMI (kg/m²)" value={form.bmi} onChange={(v) => set('bmi', v)} error={errors.bmi} placeholder="e.g. 24.5" step="0.1" />
            <NumField id="rp-sys" label="Systolic BP (mmHg)" value={form.systolicBP} onChange={(v) => set('systolicBP', v)} error={errors.systolicBP} placeholder="e.g. 120" />
            <NumField id="rp-dia" label="Diastolic BP (mmHg)" value={form.diastolicBP} onChange={(v) => set('diastolicBP', v)} error={errors.diastolicBP} placeholder="e.g. 80" />
            <NumField id="rp-glu" label="Fasting glucose (mg/dL)" value={form.glucose} onChange={(v) => set('glucose', v)} error={errors.glucose} placeholder="e.g. 95" />
          </div>

          <fieldset>
            <legend className="hc-label">Lifestyle factors</legend>
            <div className="space-y-2.5">
              <Toggle label="Current smoker" checked={form.smoker} onChange={(v) => set('smoker', v)} />
              <Toggle label="Exercises regularly (30+ min, most days)" checked={form.exercisesRegularly} onChange={(v) => set('exercisesRegularly', v)} />
              <Toggle label="Family history of chronic disease" checked={form.familyHistory} onChange={(v) => set('familyHistory', v)} />
            </div>
          </fieldset>
        </div>

        <div className="mt-8 flex gap-2">
          <button type="submit" className="hc-btn-primary"><Activity className="h-4 w-4" /> Run Demonstration Prediction</button>
        </div>
      </form>
    </div>
  );
}

function NumField({ id, label, value, onChange, error, placeholder, step }: {
  id: string; label: string; value: string; onChange: (v: string) => void; error?: string; placeholder?: string; step?: string;
}) {
  return (
    <div>
      <label className="hc-label" htmlFor={id}>{label}</label>
      <input id={id} type="number" step={step ?? '1'} value={value} placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={`hc-input ${error ? 'border-red-400' : ''}`} />
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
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

/** Clearly labelled demonstration prognosis with factor contributions. */
function PredictionResult({ result, onReset }: { result: RiskPredictionResult; onReset: () => void }) {
  const contributions = result.factors
    .map((f) => ({
      label: f.label.length > 28 ? `${f.label.slice(0, 26)}…` : f.label,
      value: f.impact === 'raises' ? 1 : -1,
      raises: f.impact === 'raises',
    }))
    // de-duplicate by label
    .filter((f, i, arr) => arr.findIndex((x) => x.label === f.label) === i)
    .map((f) => ({ ...f, value: f.raises ? 8 + (result.score % 7) : -(5 + (result.score % 4)) }));

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Prediction Result" subtitle="DEMONSTRATION output — not a clinically validated prediction." />
      <div className="mb-6"><DisclaimerBanner /></div>

      <div className="hc-card p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <RiskBadge category={result.category} />
            <h2 className="text-lg font-semibold text-slate-900">{result.headline}</h2>
          </div>
          <div className="text-right">
            <p className="text-2xl font-semibold text-slate-900">{result.score}<span className="text-sm font-normal text-slate-400">/100</span></p>
            <p className="text-xs text-slate-400">Illustrative risk score</p>
          </div>
        </div>

        {/* Score bar */}
        <div className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{ width: `${result.score}%`, background: result.category === 'Low' ? '#10b981' : result.category === 'Moderate' ? '#f59e0b' : '#ef4444' }}
          />
        </div>
        <p className="mt-2 text-xs text-slate-400">Demonstration score derived from transparent, fixed rules — no trained model is involved.</p>

        <h3 className="mt-6 text-sm font-semibold text-slate-800">Risk contribution visualization (illustrative)</h3>
        <p className="text-xs text-slate-400">Approximate weight of each factor in the demonstration score — teal bars reduce risk, rose bars raise it.</p>
        <div className="mt-3" style={{ height: contributions.length * 34 + 20 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={contributions} layout="vertical" barSize={14} margin={{ left: 8, right: 16 }}>
              <XAxis type="number" hide domain={[-15, 25]} />
              <YAxis type="category" dataKey="label" tickLine={false} axisLine={false} width={200} tick={{ fontSize: 11, fill: '#64748b' }} />
              <Tooltip
                cursor={{ fill: '#f8fafc' }}
                formatter={(value) => [`${Math.abs(Number(value))} pts (illustrative)`, 'Contribution']}
                contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }}
              />
              <Bar dataKey="value" radius={[4, 4, 4, 4]}>
                {contributions.map((c, i) => (
                  <Cell key={i} fill={c.raises ? '#f87171' : '#2dd4bf'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <h3 className="mt-6 text-sm font-semibold text-slate-800">Factors influencing this demonstration result</h3>
        <ul className="mt-2 space-y-1.5">
          {result.factors.map((f, i) => (
            <li key={i} className="flex items-start gap-2.5 rounded-lg bg-gray-50 px-3.5 py-2 text-sm">
              <span
                className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${f.impact === 'raises' ? 'bg-red-400' : 'bg-emerald-400'}`}
                aria-hidden
              />
              <span className="text-slate-700">
                <span className="font-medium">{f.label}</span> — {f.detail}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex gap-2">
          <button onClick={onReset} className="hc-btn-primary"><RotateCcw className="h-4 w-4" /> New Prediction</button>
        </div>
      </div>
    </div>
  );
}
