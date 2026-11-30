import { useEffect, useMemo, useState } from 'react';
import {
  Users, ClipboardList, AlertTriangle, Activity, ArrowUpRight, ArrowRight,
  UserPlus, Stethoscope, TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell,
} from 'recharts';
import type { Assessment, Patient, RiskCategory } from '@/types';
import { getAssessments, getPatients, delay, ensureSeeded } from '@/lib/store';
import { LoadingState, PageHeader, RiskBadge } from '@/components/ui';

const CATEGORY_COLORS: Record<RiskCategory, string> = {
  Low: '#10b981',
  Moderate: '#f59e0b',
  Elevated: '#ef4444',
};

/** Overview dashboard: KPI cards, weekly chart, risk donut, recent activity table. */
export function Overview({ onNavigate }: { onNavigate: (r: 'patients' | 'symptoms' | 'risk' | 'records' | 'insights') => void }) {
  const [loading, setLoading] = useState(true);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [assessments, setAssessments] = useState<Assessment[]>([]);

  useEffect(() => {
    ensureSeeded();
    (async () => {
      await delay(400);
      setPatients(getPatients());
      setAssessments(getAssessments());
      setLoading(false);
    })();
  }, []);

  const weekly = useMemo(() => {
    const days: { day: string; count: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push({
        day: d.toLocaleDateString('en-US', { weekday: 'short' }),
        count: assessments.filter((a) => new Date(a.createdAt).toDateString() === d.toDateString()).length,
      });
    }
    return days;
  }, [assessments]);

  const riskDist = useMemo(() => {
    const counts: Record<RiskCategory, number> = { Low: 0, Moderate: 0, Elevated: 0 };
    assessments.forEach((a) => counts[a.category]++);
    return (Object.keys(counts) as RiskCategory[])
      .map((c) => ({ name: c, value: counts[c] }))
      .filter((d) => d.value > 0);
  }, [assessments]);

  const elevated = assessments.filter((a) => a.category === 'Elevated').length;
  const kpis = [
    { label: 'Total Patients', value: patients.length, icon: Users, delta: '+2 this week', to: 'patients' as const },
    { label: 'Assessments Performed', value: assessments.length, icon: ClipboardList, delta: '+4 this week', to: 'records' as const },
    { label: 'Elevated Risk Cases', value: elevated, icon: AlertTriangle, delta: 'sample data', to: 'insights' as const },
    { label: 'Avg. per Day (7d)', value: (assessments.length / 7).toFixed(1), icon: Activity, delta: 'rolling week', to: 'insights' as const },
  ];

  if (loading) return <LoadingState label="Loading dashboard…" />;

  return (
    <div>
      <PageHeader
        title="Welcome back, Dr. Rowan"
        subtitle="Here is a summary of demo activity across HealthCure. All data is fictional."
        actions={
          <button onClick={() => onNavigate('symptoms')} className="hc-btn-primary">
            <Stethoscope className="h-4 w-4" /> New Assessment
          </button>
        }
      />

      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map(({ label, value, icon: Icon, delta, to }) => (
          <button
            key={label}
            onClick={() => onNavigate(to)}
            className="hc-card group p-5 text-left transition hover:shadow-card-hover"
          >
            <div className="flex items-start justify-between">
              <div className="rounded-lg bg-teal-50 p-2.5 ring-1 ring-teal-100">
                <Icon className="h-5 w-5 text-teal-600" />
              </div>
              <ArrowUpRight className="h-4 w-4 text-gray-300 transition group-hover:text-teal-500" />
            </div>
            <p className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">{value}</p>
            <p className="mt-0.5 text-sm font-medium text-slate-600">{label}</p>
            <p className="mt-1 text-xs text-slate-400">{delta}</p>
          </button>
        ))}
      </div>

      {/* Charts */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-5">
        <div className="hc-card p-5 lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-800">Weekly Assessments</h2>
              <p className="text-xs text-slate-400">Sample data · last 7 days</p>
            </div>
            <TrendingUp className="h-4 w-4 text-teal-600" />
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={weekly} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef1f5" vertical={false} />
              <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} width={28} />
              <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }} />
              <Bar dataKey="count" name="Assessments" fill="#0ea5a3" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="hc-card p-5 lg:col-span-2">
          <div className="mb-2">
            <h2 className="text-sm font-semibold text-slate-800">Risk Distribution</h2>
            <p className="text-xs text-slate-400">Sample data · all assessments</p>
          </div>
          {riskDist.length === 0 ? (
            <p className="py-16 text-center text-sm text-slate-400">No assessments yet.</p>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={210}>
                <PieChart>
                  <Pie data={riskDist} dataKey="value" nameKey="name" innerRadius={58} outerRadius={85} paddingAngle={3} strokeWidth={0}>
                    {riskDist.map((d) => (
                      <Cell key={d.name} fill={CATEGORY_COLORS[d.name]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-1 flex justify-center gap-4">
                {riskDist.map((d) => (
                  <div key={d.name} className="flex items-center gap-1.5 text-xs text-slate-600">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: CATEGORY_COLORS[d.name] }} />
                    {d.name} ({d.value})
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Recent assessments + quick actions */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-5">
        <div className="hc-card overflow-hidden lg:col-span-3">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
            <h2 className="text-sm font-semibold text-slate-800">Recent Patient Assessments</h2>
            <button onClick={() => onNavigate('records')} className="flex items-center gap-1 text-xs font-medium text-teal-600 hover:text-teal-700">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-xs uppercase tracking-wide text-slate-400">
                  <th className="px-5 py-2.5 font-medium">Patient</th>
                  <th className="px-5 py-2.5 font-medium">Type</th>
                  <th className="px-5 py-2.5 font-medium">Result</th>
                  <th className="px-5 py-2.5 font-medium">When</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {assessments.slice(0, 5).map((a) => (
                  <tr key={a.id} className="hover:bg-gray-50/60">
                    <td className="px-5 py-3">
                      <p className="font-medium text-slate-800">{a.patientName}</p>
                      <p className="text-xs text-slate-400">{a.patientId}</p>
                    </td>
                    <td className="px-5 py-3 text-slate-600">{a.type}</td>
                    <td className="px-5 py-3"><RiskBadge category={a.category} /></td>
                    <td className="px-5 py-3 text-xs text-slate-400">{timeAgo(a.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="hc-card p-5 lg:col-span-2">
          <h2 className="text-sm font-semibold text-slate-800">Quick Actions</h2>
          <div className="mt-4 space-y-2.5">
            <QuickAction icon={UserPlus} title="Add a patient" desc="Register a new demo patient record" onClick={() => onNavigate('patients')} />
            <QuickAction icon={Stethoscope} title="Start symptom assessment" desc="Guided multi-step form" onClick={() => onNavigate('symptoms')} />
            <QuickAction icon={Activity} title="Run risk prediction" desc="Demonstration health indicators" onClick={() => onNavigate('risk')} />
          </div>
        </div>
      </div>
    </div>
  );
}

function QuickAction({ icon: Icon, title, desc, onClick }: { icon: typeof Users; title: string; desc: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-lg border border-gray-200 p-3.5 text-left transition hover:border-teal-300 hover:bg-teal-50/40"
    >
      <div className="rounded-lg bg-navy-900/5 p-2">
        <Icon className="h-4 w-4 text-navy-700" />
      </div>
      <div>
        <p className="text-sm font-medium text-slate-800">{title}</p>
        <p className="text-xs text-slate-400">{desc}</p>
      </div>
    </button>
  );
}

function timeAgo(iso: string): string {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}
