/** Shared domain types for the HealthCure demo application. */

export type Gender = 'Male' | 'Female' | 'Other';

export type RiskCategory = 'Low' | 'Moderate' | 'Elevated';

export interface Patient {
  id: string;          // e.g. "HC-1042"
  name: string;
  age: number;
  gender: Gender;
  contact: string;
  email: string;
  registeredAt: string; // ISO date (yyyy-mm-dd)
}

export interface Assessment {
  id: string;
  patientId: string;
  patientName: string;
  type: 'Disease Diagnosis' | 'Risk Prognosis' | 'Image Analysis' | 'Treatment Plan';
  result: string;       // summary headline, e.g. "Low risk"
  category: RiskCategory;
  notes?: string;
  createdAt: string;    // ISO timestamp
}

export interface HealthRecord {
  id: string;
  patientId: string;
  patientName: string;
  title: string;
  category: RiskCategory;
  summary: string;
  recordedAt: string;   // ISO timestamp
}

// ------------------------------------------------------ risk prognosis demo

export interface RiskPredictionInput {
  age: number;
  bmi: number;
  systolicBP: number;
  diastolicBP: number;
  glucose: number;
  smoker: boolean;
  exercisesRegularly: boolean;
  familyHistory: boolean;
}

export interface RiskPredictionResult {
  category: RiskCategory;
  score: number;              // 0-100 illustrative risk score
  headline: string;
  factors: { label: string; impact: 'raises' | 'lowers'; detail: string }[];
}

// --------------------------------------------------- disease diagnosis demo

export interface DiagnosisInput {
  patientId?: string;
  age: number;
  gender: Gender;
  symptoms: string[];
  duration: 'Under 3 days' | '3–7 days' | '1–2 weeks' | '2–4 weeks' | 'Over a month';
  severity: 1 | 2 | 3 | 4 | 5;
  notes?: string;
}

export interface DiagnosisCondition {
  name: string;
  confidence: number;      // 0-100 illustrative match score
  category: RiskCategory;  // urgency bucket
  description: string;
}

export interface DiagnosisResult {
  urgency: RiskCategory;
  headline: string;
  differentials: DiagnosisCondition[];
  redFlags: string[];
  recommendedWorkup: string[];
  factors: { label: string; detail: string }[];
}

// --------------------------------------------------- medical imaging (demo)

export type ScanModality = 'Chest X-ray' | 'MRI' | 'CT Scan' | 'Ultrasound' | 'Dermatology Photo';

export interface ImageAnalysisResult {
  modality: ScanModality;
  quality: 'Adequate (simulated)' | 'Low (simulated)';
  findings: { region: string; observation: string; severity: RiskCategory }[];
  overall: RiskCategory;
  headline: string;
}

// ------------------------------------------------------- treatment planning

export interface CarePlanSection {
  id: string;
  title: string;            // e.g. "Nutrition", "Physical Activity"
  status: 'Draft' | 'Active' | 'Under Review';
  description: string;
}

export interface MedicationPlaceholder {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  notes: string;
}

export interface FollowUpAppointment {
  id: string;
  patientId: string;
  date: string;   // yyyy-mm-dd
  purpose: string;
}

export interface TreatmentPlan {
  id: string;
  patientId: string;
  patientName: string;
  title: string;
  status: 'Draft' | 'Active' | 'Under Review';
  sections: CarePlanSection[];
  medications: MedicationPlaceholder[];
  followUps: FollowUpAppointment[];
  createdAt: string;
}
