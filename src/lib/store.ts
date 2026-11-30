/** localStorage-backed demo persistence for HealthCure. */
import type { Patient, Assessment, HealthRecord, TreatmentPlan } from '@/types';

const KEYS = {
  patients: 'healthcure.patients',
  assessments: 'healthcure.assessments',
  records: 'healthcure.records',
  plans: 'healthcure.plans',
  seeded: 'healthcure.seeded',
} as const;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

/** Simulated latency so loading states are demonstrable. */
export function delay(ms = 350): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ---------------------------------------------------------------- seed data

function isoDaysAgo(days: number, hour = 10): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, 15, 0, 0);
  return d.toISOString();
}

const SEED_PATIENTS: Patient[] = [
  { id: 'HC-1001', name: 'Amelia Hartwell', age: 34, gender: 'Female', contact: '+1 555-0134', email: 'amelia.hartwell@example.com', registeredAt: '2025-08-12' },
  { id: 'HC-1002', name: 'Daniel Okafor', age: 47, gender: 'Male', contact: '+1 555-0177', email: 'daniel.okafor@example.com', registeredAt: '2025-08-19' },
  { id: 'HC-1003', name: 'Priya Raman', age: 28, gender: 'Female', contact: '+1 555-0152', email: 'priya.raman@example.com', registeredAt: '2025-09-02' },
  { id: 'HC-1004', name: 'Marcus Lindqvist', age: 61, gender: 'Male', contact: '+1 555-0163', email: 'marcus.l@example.com', registeredAt: '2025-09-14' },
  { id: 'HC-1005', name: 'Sofia Marchetti', age: 39, gender: 'Female', contact: '+1 555-0188', email: 'sofia.marchetti@example.com', registeredAt: '2025-09-28' },
  { id: 'HC-1006', name: 'Ethan Brooks', age: 52, gender: 'Male', contact: '+1 555-0190', email: 'ethan.brooks@example.com', registeredAt: '2025-10-05' },
  { id: 'HC-1007', name: 'Leila Haddad', age: 45, gender: 'Female', contact: '+1 555-0111', email: 'leila.haddad@example.com', registeredAt: '2025-10-21' },
  { id: 'HC-1008', name: 'Robert Kowalski', age: 68, gender: 'Male', contact: '+1 555-0142', email: 'r.kowalski@example.com', registeredAt: '2025-11-03' },
  { id: 'HC-1009', name: 'Grace Nwosu', age: 31, gender: 'Female', contact: '+1 555-0155', email: 'grace.nwosu@example.com', registeredAt: '2025-11-12' },
  { id: 'HC-1010', name: 'Hiroshi Tanaka', age: 58, gender: 'Male', contact: '+1 555-0166', email: 'h.tanaka@example.com', registeredAt: '2025-11-20' },
];

const SEED_ASSESSMENTS: Assessment[] = [
  { id: 'AS-2001', patientId: 'HC-1001', patientName: 'Amelia Hartwell', type: 'Disease Diagnosis', result: 'Routine self-care may be sufficient', category: 'Low', createdAt: isoDaysAgo(6, 9) },
  { id: 'AS-2002', patientId: 'HC-1002', patientName: 'Daniel Okafor', type: 'Risk Prognosis', result: 'Moderate demonstration risk', category: 'Moderate', createdAt: isoDaysAgo(6, 11) },
  { id: 'AS-2003', patientId: 'HC-1004', patientName: 'Marcus Lindqvist', type: 'Risk Prognosis', result: 'Elevated demonstration risk', category: 'Elevated', createdAt: isoDaysAgo(5, 14) },
  { id: 'AS-2004', patientId: 'HC-1003', patientName: 'Priya Raman', type: 'Image Analysis', result: 'No simulated abnormality prioritized', category: 'Low', createdAt: isoDaysAgo(4, 10) },
  { id: 'AS-2005', patientId: 'HC-1005', patientName: 'Sofia Marchetti', type: 'Disease Diagnosis', result: 'Consider consulting a professional', category: 'Moderate', createdAt: isoDaysAgo(3, 9) },
  { id: 'AS-2006', patientId: 'HC-1006', patientName: 'Ethan Brooks', type: 'Risk Prognosis', result: 'Moderate demonstration risk', category: 'Moderate', createdAt: isoDaysAgo(2, 15) },
  { id: 'AS-2007', patientId: 'HC-1008', patientName: 'Robert Kowalski', type: 'Risk Prognosis', result: 'Elevated demonstration risk', category: 'Elevated', createdAt: isoDaysAgo(1, 11) },
  { id: 'AS-2008', patientId: 'HC-1009', patientName: 'Grace Nwosu', type: 'Disease Diagnosis', result: 'Routine self-care may be sufficient', category: 'Low', createdAt: isoDaysAgo(1, 16) },
  { id: 'AS-2009', patientId: 'HC-1010', patientName: 'Hiroshi Tanaka', type: 'Treatment Plan', result: 'Plan drafted for review', category: 'Moderate', createdAt: isoDaysAgo(0, 9) },
  { id: 'AS-2010', patientId: 'HC-1007', patientName: 'Leila Haddad', type: 'Disease Diagnosis', result: 'Routine self-care may be sufficient', category: 'Low', createdAt: isoDaysAgo(0, 12) },
];

const SEED_RECORDS: HealthRecord[] = SEED_ASSESSMENTS.map((a, i) => ({
  id: `REC-${3001 + i}`,
  patientId: a.patientId,
  patientName: a.patientName,
  title:
    a.type === 'Risk Prognosis' ? 'Risk prognosis report'
    : a.type === 'Image Analysis' ? 'Image analysis summary'
    : a.type === 'Treatment Plan' ? 'Treatment plan summary'
    : 'Diagnostic assessment report',
  category: a.category,
  summary:
    a.category === 'Low'
      ? 'Illustrative result within expected range. Continue routine monitoring.'
      : a.category === 'Moderate'
        ? 'Illustrative result suggests follow-up in the coming weeks.'
        : 'Illustrative result recommends prompt professional consultation.',
  recordedAt: a.createdAt,
}));

const SEED_PLANS: TreatmentPlan[] = [
  {
    id: 'PLAN-4001', patientId: 'HC-1002', patientName: 'Daniel Okafor', title: 'Cardiovascular risk reduction plan',
    status: 'Under Review', createdAt: isoDaysAgo(2, 10),
    sections: [
      { id: 's1', title: 'Nutrition', status: 'Active', description: 'Sample guidance: reduce sodium, emphasize vegetables and whole grains.' },
      { id: 's2', title: 'Physical Activity', status: 'Active', description: 'Sample guidance: 30 minutes of moderate activity, five days per week.' },
      { id: 's3', title: 'Monitoring', status: 'Under Review', description: 'Sample cadence: blood pressure log twice weekly; glucose panel monthly.' },
    ],
    medications: [
      { id: 'm1', name: 'Sample — Antihypertensive (placeholder)', dosage: 'Placeholder', frequency: 'Placeholder', notes: 'Illustrative entry only. Prescribing requires professional review.' },
    ],
    followUps: [
      { id: 'f1', patientId: 'HC-1002', date: isoDaysAgo(-14).slice(0, 10), purpose: 'Review blood pressure log and plan progress' },
    ],
  },
  {
    id: 'PLAN-4002', patientId: 'HC-1005', patientName: 'Sofia Marchetti', title: 'Post-infection recovery plan',
    status: 'Draft', createdAt: isoDaysAgo(1, 15),
    sections: [
      { id: 's1', title: 'Rest & Recovery', status: 'Draft', description: 'Sample guidance: graded return to activity over two weeks.' },
      { id: 's2', title: 'Hydration & Nutrition', status: 'Draft', description: 'Sample guidance: maintain hydration; small frequent meals.' },
    ],
    medications: [],
    followUps: [
      { id: 'f1', patientId: 'HC-1005', date: isoDaysAgo(-7).slice(0, 10), purpose: 'Symptom resolution check' },
    ],
  },
];

/** Populates localStorage with fictional demo data on first run. */
export function ensureSeeded(): void {
  if (localStorage.getItem(KEYS.seeded) === '1') return;
  write(KEYS.patients, SEED_PATIENTS);
  write(KEYS.assessments, SEED_ASSESSMENTS);
  write(KEYS.records, SEED_RECORDS);
  write(KEYS.plans, SEED_PLANS);
  localStorage.setItem(KEYS.seeded, '1');
}

// ------------------------------------------------------------------- stores

export function getPatients(): Patient[] {
  return read<Patient[]>(KEYS.patients, []);
}

export function savePatients(patients: Patient[]): void {
  write(KEYS.patients, patients);
}

export function getAssessments(): Assessment[] {
  return read<Assessment[]>(KEYS.assessments, []);
}

export function saveAssessments(list: Assessment[]): void {
  write(KEYS.assessments, list);
}

export function getRecords(): HealthRecord[] {
  return read<HealthRecord[]>(KEYS.records, []);
}

export function saveRecords(list: HealthRecord[]): void {
  write(KEYS.records, list);
}

export function addAssessment(a: Assessment): void {
  const list = getAssessments();
  list.unshift(a);
  saveAssessments(list);
}

export function addRecord(r: HealthRecord): void {
  const list = getRecords();
  list.unshift(r);
  saveRecords(list);
}

export function getPlans(): TreatmentPlan[] {
  return read<TreatmentPlan[]>(KEYS.plans, []);
}

export function savePlans(plans: TreatmentPlan[]): void {
  write(KEYS.plans, plans);
}

export function upsertPlan(plan: TreatmentPlan): void {
  const list = getPlans();
  const i = list.findIndex((p) => p.id === plan.id);
  if (i >= 0) list[i] = plan;
  else list.unshift(plan);
  savePlans(list);
}

export function nextPatientId(): string {
  const nums = getPatients()
    .map((p) => Number(p.id.replace('HC-', '')))
    .filter((n) => !Number.isNaN(n));
  const max = nums.length ? Math.max(...nums) : 1000;
  return `HC-${max + 1}`;
}

/** Returns a downloadable HTML report string for a record. */
export function buildReportHtml(record: HealthRecord): string {
  const date = new Date(record.recordedAt).toLocaleString();
  return `<!doctype html><html><head><meta charset="utf-8"><title>HealthCure Report ${record.id}</title>
<style>body{font-family:Arial,sans-serif;max-width:720px;margin:40px auto;color:#1c2a3d;line-height:1.6}
h1{color:#188a89;font-size:22px} .meta{color:#64748b;font-size:13px} .box{border:1px solid #dce3ec;border-radius:8px;padding:16px;margin:16px 0}
.disclaimer{border-left:4px solid #f59e0b;background:#fffbeb;padding:12px;font-size:13px;border-radius:6px}</style></head><body>
<h1>HealthCure Sample Report</h1>
<p class="meta">Report ID: ${record.id} &middot; Generated ${date}</p>
<div class="box"><strong>Patient:</strong> ${record.patientName} (${record.patientId})<br/>
<strong>Type:</strong> ${record.title}<br/>
<strong>Illustrative category:</strong> ${record.category}<br/>
<strong>Summary:</strong> ${record.summary}</div>
<div class="disclaimer"><strong>Disclaimer:</strong> This is a sample report from an educational prototype. It does not provide medical diagnosis and is not a substitute for professional medical advice.</div>
</body></html>`;
}

export function logAssessmentAndRecord(a: Omit<Assessment, 'id' | 'createdAt'>, recordTitle: string, summary: string): void {
  const now = new Date().toISOString();
  addAssessment({ ...a, id: `AS-${Date.now()}`, createdAt: now });
  addRecord({
    id: `REC-${Date.now()}`,
    patientId: a.patientId,
    patientName: a.patientName,
    title: recordTitle,
    category: a.category,
    summary,
    recordedAt: now,
  });
}

export function downloadReport(record: HealthRecord): void {
  const blob = new Blob([buildReportHtml(record)], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `HealthCure-Report-${record.id}.html`;
  a.click();
  URL.revokeObjectURL(url);
}
