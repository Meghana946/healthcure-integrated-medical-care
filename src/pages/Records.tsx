import { useEffect, useMemo, useState } from 'react';
import { Download, FileText, Search } from 'lucide-react';
import type { HealthRecord, RiskCategory } from '@/types';
import { delay, downloadReport, ensureSeeded, getRecords } from '@/lib/store';
import { EmptyState, LoadingState, PageHeader, RiskBadge, Toast } from '@/components/ui';

/** Health Records: fictional assessment history with downloadable sample reports. */
export function Records({ searchQuery, onSearched }: { searchQuery: string; onSearched: () => void }) {
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState<HealthRecord[]>([]);
  const [localSearch, setLocalSearch] = useState('');
  const [catFilter, setCatFilter] = useState<'All' | RiskCategory>('All');
  const [toast, setToast] = useState<{ message: string; variant: 'success' | 'error' } | null>(null);

  useEffect(() => {
    ensureSeeded();
    (async () => {
      await delay(350);
      setRecords(getRecords());
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    if (searchQuery) { setLocalSearch(searchQuery); onSearched(); }
  }, [searchQuery, onSearched]);

  const filtered = useMemo(() => {
    const q = localSearch.trim().toLowerCase();
    return records
      .filter((r) => (catFilter === 'All' ? true : r.category === catFilter))
      .filter((r) => !q || r.patientName.toLowerCase().includes(q) || r.title.toLowerCase().includes(q) || r.patientId.toLowerCase().includes(q));
  }, [records, localSearch, catFilter]);

  function handleDownload(r: HealthRecord) {
    try {
      downloadReport(r);
      setToast({ message: `Report ${r.id} downloaded.`, variant: 'success' });
    } catch {
      setToast({ message: 'Could not download the report. Please try again.', variant: 'error' });
    }
  }

  if (loading) return <LoadingState label="Loading health records…" />;

  return (
    <div>
      <PageHeader
        title="Health Records"
        subtitle="Fictional assessment history with downloadable sample reports."
      />

      <div className="hc-card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-gray-100 p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search by patient or report…"
              aria-label="Search records"
              className="hc-input pl-9"
            />
          </div>
          <div className="flex items-center gap-1.5">
            {(['All', 'Low', 'Moderate', 'Elevated'] as const).map((c) => (
              <button
                key={c}
                onClick={() => setCatFilter(c)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  catFilter === c ? 'bg-navy-900 text-white' : 'bg-gray-100 text-slate-600 hover:bg-gray-200'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <span className="text-xs text-slate-400 sm:ml-auto">{filtered.length} records</span>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No records found"
            description="Try a different search term or category filter, or run a new assessment to generate a record."
          />
        ) : (
          <ul className="divide-y divide-gray-50">
            {filtered.map((r) => (
              <li key={r.id} className="flex flex-col gap-3 px-5 py-4 transition hover:bg-gray-50/60 sm:flex-row sm:items-center">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-teal-50 ring-1 ring-teal-100">
                  <FileText className="h-5 w-5 text-teal-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium text-slate-800">{r.title}</p>
                    <RiskBadge category={r.category} />
                  </div>
                  <p className="mt-0.5 truncate text-xs text-slate-500">
                    {r.patientName} ({r.patientId}) · {r.summary}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    {new Date(r.recordedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    {' · '}{new Date(r.recordedAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                  </p>
                </div>
                <button onClick={() => handleDownload(r)} className="hc-btn-secondary shrink-0">
                  <Download className="h-4 w-4" /> Download
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {toast && <Toast message={toast.message} variant={toast.variant} onClose={() => setToast(null)} />}
    </div>
  );
}
