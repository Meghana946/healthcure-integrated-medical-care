/**
 * Demo diagnosis + prognosis rule logic.
 *
 * Isolated from the UI so a real ML backend (e.g. a Python FastAPI service)
 * can replace `assessDiagnosis` / `predictRisk` later with the same
 * input/output contract. Nothing here is a trained model: all outputs are
 * transparent, illustrative heuristics for demonstration only.
 */
import type {
  RiskPredictionInput,
  RiskPredictionResult,
  DiagnosisInput,
  DiagnosisResult,
  DiagnosisCondition,
  RiskCategory,
  ScanModality,
  ImageAnalysisResult,
} from '@/types';

// ------------------------------------------------------------- risk prognosis

/** Illustrative weighted score for the prognosis demo. */
export function predictRisk(input: RiskPredictionInput): RiskPredictionResult {
  const factors: RiskPredictionResult['factors'] = [];
  let score = 5; // baseline

  if (input.age >= 65) {
    score += 20;
    factors.push({ label: 'Age 65+', impact: 'raises', detail: 'Age above 65 adds to the illustrative score.' });
  } else if (input.age >= 45) {
    score += 10;
    factors.push({ label: 'Age 45–64', impact: 'raises', detail: 'Middle age adds a moderate amount to the score.' });
  } else {
    factors.push({ label: 'Younger age', impact: 'lowers', detail: 'Age under 45 keeps the baseline low.' });
  }

  if (input.bmi >= 30) {
    score += 18;
    factors.push({ label: `BMI ${input.bmi} (obese range)`, impact: 'raises', detail: 'A BMI of 30 or above adds substantially.' });
  } else if (input.bmi >= 25) {
    score += 9;
    factors.push({ label: `BMI ${input.bmi} (overweight range)`, impact: 'raises', detail: 'A BMI of 25–29.9 adds moderately.' });
  } else {
    factors.push({ label: `BMI ${input.bmi} (healthy range)`, impact: 'lowers', detail: 'A BMI under 25 does not add to the score.' });
  }

  if (input.systolicBP >= 140 || input.diastolicBP >= 90) {
    score += 18;
    factors.push({ label: `Blood pressure ${input.systolicBP}/${input.diastolicBP}`, impact: 'raises', detail: 'Readings at or above 140/90 add substantially.' });
  } else if (input.systolicBP >= 130 || input.diastolicBP >= 85) {
    score += 9;
    factors.push({ label: `Blood pressure ${input.systolicBP}/${input.diastolicBP}`, impact: 'raises', detail: 'Readings slightly above normal add moderately.' });
  } else {
    factors.push({ label: `Blood pressure ${input.systolicBP}/${input.diastolicBP}`, impact: 'lowers', detail: 'Blood pressure in the normal range.' });
  }

  if (input.glucose >= 126) {
    score += 18;
    factors.push({ label: `Glucose ${input.glucose} mg/dL`, impact: 'raises', detail: 'Fasting glucose at or above 126 mg/dL adds substantially.' });
  } else if (input.glucose >= 100) {
    score += 9;
    factors.push({ label: `Glucose ${input.glucose} mg/dL`, impact: 'raises', detail: 'Fasting glucose of 100–125 mg/dL adds moderately.' });
  } else {
    factors.push({ label: `Glucose ${input.glucose} mg/dL`, impact: 'lowers', detail: 'Glucose in the normal range.' });
  }

  if (input.smoker) {
    score += 12;
    factors.push({ label: 'Current smoker', impact: 'raises', detail: 'Smoking adds to the illustrative score.' });
  } else {
    factors.push({ label: 'Non-smoker', impact: 'lowers', detail: 'Not smoking keeps the score lower.' });
  }

  if (input.exercisesRegularly) {
    score -= 8;
    factors.push({ label: 'Exercises regularly', impact: 'lowers', detail: 'Regular activity reduces the illustrative score.' });
  } else {
    score += 6;
    factors.push({ label: 'Little or no exercise', impact: 'raises', detail: 'A sedentary lifestyle adds to the score.' });
  }

  if (input.familyHistory) {
    score += 10;
    factors.push({ label: 'Family history of chronic disease', impact: 'raises', detail: 'Family history adds to the illustrative score.' });
  }

  score = Math.max(0, Math.min(100, score));
  const category: RiskCategory = score >= 55 ? 'Elevated' : score >= 30 ? 'Moderate' : 'Low';

  const headline =
    category === 'Low'
      ? 'Low demonstration risk'
      : category === 'Moderate'
        ? 'Moderate demonstration risk'
        : 'Elevated demonstration risk';

  return { category, score, headline, factors };
}

// ------------------------------------------------------------ disease diagnosis

interface ConditionRule {
  name: string;
  symptoms: string[];
  base: number;
  description: string;
}

const CONDITION_RULES: ConditionRule[] = [
  { name: 'Viral upper respiratory infection', symptoms: ['Fever', 'Sore throat', 'Persistent cough', 'Headache', 'Fatigue'], base: 22, description: 'Common viral illness of the nose and throat, usually self-limiting.' },
  { name: 'Seasonal allergic rhinitis', symptoms: ['Sore throat', 'Headache', 'Fatigue', 'Persistent cough'], base: 14, description: 'Allergy-related inflammation triggered by airborne allergens.' },
  { name: 'Acute bronchitis', symptoms: ['Persistent cough', 'Fatigue', 'Fever', 'Shortness of breath'], base: 18, description: 'Inflammation of the bronchial tubes, often following a cold.' },
  { name: 'Community-acquired pneumonia', symptoms: ['Fever', 'Persistent cough', 'Shortness of breath', 'Fatigue'], base: 12, description: 'Lung infection requiring professional evaluation; may need imaging.' },
  { name: 'Tension-type headache', symptoms: ['Headache', 'Fatigue', 'Muscle aches'], base: 20, description: 'Most common headache pattern, often stress-related.' },
  { name: 'Migraine', symptoms: ['Headache', 'Nausea', 'Dizziness'], base: 18, description: 'Recurring headache disorder, frequently with light sensitivity.' },
  { name: 'Acute gastroenteritis', symptoms: ['Nausea', 'Abdominal pain', 'Loss of appetite', 'Fever'], base: 20, description: 'Short-term digestive upset, frequently viral.' },
  { name: 'Musculoskeletal strain', symptoms: ['Muscle aches', 'Fatigue', 'Abdominal pain'], base: 15, description: 'Soft-tissue strain from activity or posture.' },
  { name: 'Anemia (screen suggested)', symptoms: ['Fatigue', 'Dizziness', 'Loss of appetite', 'Headache'], base: 12, description: 'Reduced oxygen-carrying capacity; laboratory workup advised.' },
  { name: 'Cardiac event (rule out urgently)', symptoms: ['Chest pain', 'Shortness of breath', 'Dizziness', 'Nausea'], base: 8, description: 'Potentially serious cardiac cause — requires immediate professional evaluation.' },
];

const RED_FLAG_PAIRS: { a: string; b: string; flag: string }[] = [
  { a: 'Chest pain', b: 'Shortness of breath', flag: 'Chest pain accompanied by shortness of breath warrants urgent professional evaluation.' },
  { a: 'Chest pain', b: 'Dizziness', flag: 'Chest pain with dizziness should be assessed without delay.' },
  { a: 'Fever', b: 'Shortness of breath', flag: 'Fever combined with breathing difficulty needs prompt clinical review.' },
];

/** Illustrative differential diagnosis demo. Educational only — never a diagnosis. */
export function assessDiagnosis(input: DiagnosisInput): DiagnosisResult {
  const factors: DiagnosisResult['factors'] = [];
  let urgencyScore = 0;

  for (const name of input.symptoms) {
    urgencyScore += name === 'Chest pain' || name === 'Shortness of breath' ? 4 : 2;
  }
  if (input.severity >= 4) {
    urgencyScore += 8;
    factors.push({ label: `Severity ${input.severity}/5`, detail: 'High reported severity raises the demonstration urgency.' });
  } else if (input.severity >= 3) {
    urgencyScore += 4;
    factors.push({ label: `Severity ${input.severity}/5`, detail: 'Moderate severity adds a small amount.' });
  } else {
    factors.push({ label: `Severity ${input.severity}/5`, detail: 'Mild severity keeps the urgency low.' });
  }
  if (input.duration === 'Over a month') {
    urgencyScore += 6;
    factors.push({ label: 'Duration over a month', detail: 'Long-lasting symptoms raise the demonstration urgency.' });
  } else if (input.duration === '2–4 weeks') {
    urgencyScore += 3;
  }
  if (input.age >= 65) {
    urgencyScore += 5;
    factors.push({ label: 'Age 65+', detail: 'Higher age raises the demonstration urgency.' });
  }

  const urgency: RiskCategory = urgencyScore >= 14 ? 'Elevated' : urgencyScore >= 7 ? 'Moderate' : 'Low';

  // Illustrative differential ranking: overlap between reported symptoms and each rule.
  const differentials: DiagnosisCondition[] = CONDITION_RULES
    .map((rule) => {
      const overlap = rule.symptoms.filter((s) => input.symptoms.includes(s)).length;
      const coverage = overlap / rule.symptoms.length;
      const confidence = Math.round(Math.min(95, rule.base + overlap * 14 + coverage * 22));
      return { name: rule.name, confidence, description: rule.description, category: (rule.name.includes('urgent') || rule.name.includes('pneumonia') || rule.name.includes('Cardiac')) ? 'Moderate' : 'Low' } as DiagnosisCondition;
    })
    .filter((d) => d.confidence >= 30)
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 4);

  if (differentials.length === 0) {
    differentials.push({
      name: 'Non-specific presentation',
      confidence: 40,
      category: 'Low',
      description: 'The selected symptom pattern does not strongly match a demonstration condition.',
    });
  }
  factors.push({
    label: 'Symptom pattern matching',
    detail: `Top demonstration match: ${differentials[0].name} at ${differentials[0].confidence}% illustrative similarity.`,
  });

  const redFlags = RED_FLAG_PAIRS
    .filter((p) => input.symptoms.includes(p.a) && input.symptoms.includes(p.b))
    .map((p) => p.flag);
  if (input.severity === 5) {
    redFlags.push('Severity reported as 5/5 — same-day professional evaluation is advisable.');
  }

  const recommendedWorkup =
    urgency === 'Elevated'
      ? [
          'In-person clinical examination as soon as possible.',
          'Baseline laboratory panel and vital signs review.',
          'ECG and chest imaging if cardiac or pulmonary cause is suspected.',
        ]
      : urgency === 'Moderate'
        ? [
            'Routine clinical consultation within a few days.',
            'Basic laboratory screening if symptoms persist.',
            'Symptom diary to track progression.',
          ]
        : [
            'Rest, hydration and over-the-counter symptom relief as needed.',
            'Routine follow-up if symptoms last beyond the expected course.',
            'No immediate workup indicated in this demonstration.',
          ];

  const headline =
    urgency === 'Low'
      ? 'Routine self-care may be sufficient'
      : urgency === 'Moderate'
        ? 'Consider consulting a healthcare professional'
        : 'Prompt medical evaluation is advisable';

  return { urgency, headline, differentials, redFlags, recommendedWorkup, factors };
}

// --------------------------------------------------- medical imaging (demo only)

/** Simulated image analysis: deterministic pseudo-findings, no real inference. */
export function analyzeImage(modality: ScanModality, fileSize: number, fileName: string): ImageAnalysisResult {
  // Deterministic pseudo-randomness so the same file always yields the same demo output.
  let seed = fileSize + fileName.length * 7;
  const next = () => {
    seed = (seed * 31 + 17) % 997;
    return seed / 997;
  };

  const FINDING_BANK: Record<ScanModality, { region: string; observation: string; severity: RiskCategory }[]> = {
    'Chest X-ray': [
      { region: 'Right lower lobe', observation: 'Simulated pattern of increased opacity — review advised', severity: 'Moderate' },
      { region: 'Cardiac silhouette', observation: 'Simulated normal contour', severity: 'Low' },
      { region: 'Pleural spaces', observation: 'No simulated abnormality highlighted', severity: 'Low' },
    ],
    MRI: [
      { region: 'Left hemisphere', observation: 'Simulated subtle signal variation — correlate clinically', severity: 'Moderate' },
      { region: 'Ventricular system', observation: 'Simulated normal size and symmetry', severity: 'Low' },
    ],
    'CT Scan': [
      { region: 'Abdominal cavity', observation: 'Simulated small focal density — follow-up suggested', severity: 'Moderate' },
      { region: 'Bony structures', observation: 'No simulated fracture pattern highlighted', severity: 'Low' },
    ],
    Ultrasound: [
      { region: 'Right upper quadrant', observation: 'Simulated echogenic focus — correlate with labs', severity: 'Moderate' },
      { region: 'Liver parenchyma', observation: 'Simulated homogeneous echo pattern', severity: 'Low' },
    ],
    'Dermatology Photo': [
      { region: 'Lesion border', observation: 'Simulated irregular border pattern — dermatology review advised', severity: 'Moderate' },
      { region: 'Surrounding skin', observation: 'No simulated secondary changes highlighted', severity: 'Low' },
    ],
  };

  const bank = FINDING_BANK[modality];
  const pick = Math.floor(next() * bank.length);
  const findings = [bank[pick], bank[(pick + 1) % bank.length]];

  const overall: RiskCategory = findings.some((f) => f.severity === 'Moderate') && next() > 0.35 ? 'Moderate' : 'Low';

  return {
    modality,
    quality: fileSize > 40_000 ? 'Adequate (simulated)' : 'Low (simulated)',
    findings,
    overall,
    headline:
      overall === 'Low'
        ? 'No simulated abnormality prioritized for review'
        : 'Simulated findings flagged for professional review',
  };
}
