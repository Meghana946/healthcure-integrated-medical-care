import { useEffect, useRef, useState } from 'react';
import { Upload, X, ScanLine, RotateCcw, ImageIcon } from 'lucide-react';
import type { ScanModality, ImageAnalysisResult, Patient } from '@/types';
import { analyzeImage } from '@/lib/prediction';
import { delay, getPatients, logAssessmentAndRecord } from '@/lib/store';
import { DisclaimerBanner, LoadingState, PageHeader, RiskBadge, EmptyState } from '@/components/ui';

const MODALITIES: ScanModality[] = ['Chest X-ray', 'MRI', 'CT Scan', 'Ultrasound', 'Dermatology Photo'];

/**
 * Medical Image Analysis module. Accepts a local file for preview only and
 * renders a SIMULATED analysis — no model inference of any kind runs on the
 * image. Every output is deterministic demo content, clearly labelled.
 */
export function Imaging() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [patientId, setPatientId] = useState('');
  const [modality, setModality] = useState<ScanModality>('Chest X-ray');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<ImageAnalysisResult | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setPatients(getPatients());
  }, []);

  useEffect(() => {
    return () => { if (previewUrl) URL.revokeObjectURL(previewUrl); };
  }, [previewUrl]);

  function handleFile(f: File | null) {
    setError('');
    setResult(null);
    if (!f) return;
    if (!f.type.startsWith('image/')) {
      setError('Please choose an image file (PNG, JPEG, WebP…).');
      return;
    }
    if (f.size > 8 * 1024 * 1024) {
      setError('File is too large. Please choose an image under 8 MB.');
      return;
    }
    setFile(f);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(f));
  }

  function clearFile() {
    setFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setResult(null);
    setError('');
    if (inputRef.current) inputRef.current.value = '';
  }

  async function runAnalysis() {
    if (!file) {
      setError('Upload an image to run the demonstration.');
      return;
    }
    setAnalyzing(true);
    await delay(1400);
    const res = analyzeImage(modality, file.size, file.name);
    const patient = patients.find((p) => p.id === patientId);
    logAssessmentAndRecord(
      {
        patientId: patient?.id ?? 'HC-1003',
        patientName: patient?.name ?? 'Priya Raman',
        type: 'Image Analysis',
        result: res.headline,
        category: res.overall,
      },
      'Image analysis summary',
      `Simulated ${modality} review — ${res.findings[0]?.observation ?? 'no findings'}.`,
    );
    setResult(res);
    setAnalyzing(false);
  }

  if (analyzing) return <LoadingState label="Running simulated image analysis (no real inference)…" />;

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Medical Image Analysis"
        subtitle="Upload preview with a simulated review workflow — no actual image inference is performed."
      />
      <div className="mb-6"><DisclaimerBanner /></div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Upload & preview */}
        <div className="hc-card p-6">
          <div className="mb-4 flex items-center gap-2">
            <ImageIcon className="h-4 w-4 text-teal-600" />
            <h2 className="text-sm font-semibold text-slate-800">Image Upload</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="hc-label" htmlFor="im-patient">Link to patient (optional)</label>
              <select id="im-patient" value={patientId} onChange={(e) => setPatientId(e.target.value)} className="hc-input">
                <option value="">Not linked</option>
                {patients.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.id})</option>)}
              </select>
            </div>
            <div>
              <label className="hc-label" htmlFor="im-modality">Modality (simulated context)</label>
              <select id="im-modality" value={modality} onChange={(e) => setModality(e.target.value as ScanModality)} className="hc-input">
                {MODALITIES.map((m) => <option key={m}>{m}</option>)}
              </select>
            </div>

            {previewUrl ? (
              <div className="relative overflow-hidden rounded-lg border border-gray-200">
                <img src={previewUrl} alt="Uploaded preview" className="max-h-72 w-full object-contain bg-gray-50" />
                <button
                  onClick={clearFile}
                  className="absolute right-2 top-2 rounded-lg bg-white/95 p-1.5 text-slate-600 shadow hover:text-red-600"
                  aria-label="Remove image"
                >
                  <X className="h-4 w-4" />
                </button>
                <p className="border-t border-gray-100 bg-white px-3 py-2 text-xs text-slate-500">
                  {file?.name} · {(file ? file.size / 1024 : 0).toFixed(0)} KB · preview only
                </p>
              </div>
            ) : (
              <button
                onClick={() => inputRef.current?.click()}
                className="flex w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-300 py-10 text-center transition hover:border-teal-400 hover:bg-teal-50/40"
              >
                <Upload className="h-6 w-6 text-gray-400" />
                <span className="text-sm font-medium text-slate-600">Click to upload an image</span>
                <span className="text-xs text-slate-400">PNG, JPEG or WebP up to 8 MB — stays in your browser</span>
              </button>
            )}
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
            />
            {error && <p className="text-xs text-red-600">{error}</p>}

            <button onClick={runAnalysis} className="hc-btn-primary w-full" disabled={!file}>
              <ScanLine className="h-4 w-4" /> Run Simulated Analysis
            </button>
          </div>
        </div>

        {/* Results panel */}
        <div className="hc-card p-6">
          <div className="mb-4 flex items-center gap-2">
            <ScanLine className="h-4 w-4 text-teal-600" />
            <h2 className="text-sm font-semibold text-slate-800">Simulated Analysis Output</h2>
          </div>

          {result ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <RiskBadge category={result.overall} />
                <p className="text-sm font-semibold text-slate-800">{result.headline}</p>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg bg-gray-50 px-3 py-2">
                  <p className="text-slate-400">Modality</p>
                  <p className="mt-0.5 font-medium text-slate-700">{result.modality}</p>
                </div>
                <div className="rounded-lg bg-gray-50 px-3 py-2">
                  <p className="text-slate-400">Image quality</p>
                  <p className="mt-0.5 font-medium text-slate-700">{result.quality}</p>
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Simulated findings</p>
                <ul className="mt-2 space-y-2">
                  {result.findings.map((f, i) => (
                    <li key={i} className="rounded-lg border border-gray-100 bg-gray-50/60 px-3.5 py-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium text-slate-700">{f.region}</p>
                        <RiskBadge category={f.severity} />
                      </div>
                      <p className="mt-1 text-xs text-slate-500">{f.observation}</p>
                    </li>
                  ))}
                </ul>
              </div>
              <p className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-800">
                These findings are scripted demonstration content generated from the selected modality — the uploaded
                image was not analyzed. All outputs require professional review.
              </p>
              <button onClick={clearFile} className="hc-btn-secondary"><RotateCcw className="h-4 w-4" /> Start Over</button>
            </div>
          ) : (
            <EmptyState
              title="No analysis yet"
              description="Upload an image and run the demonstration to see simulated, clearly labelled findings here."
            />
          )}
        </div>
      </div>
    </div>
  );
}
