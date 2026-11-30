import { useEffect, useMemo, useState } from 'react';
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts';
import type { Assessment, RiskCategory } from '@/types';
import { delay, ensureSeeded, getAssessments } from '@/lib/store';
import { LoadingState, PageHeader } from '@/components/ui';

const CATEGORY_COLORS: Record<RiskCategory, string> = {
  Low: '#10b981',
  Moderate: '#f59e0b',
  Elevated: '#ef4444',
};

/** Health Insights: sample-data charts for trends and distributions. */
export function Insights() {
  const [loading, setLoading] = useState(true);
  const [assessments, setAssessments] = useState<Assessment[]>([]);

  useEffect(() => {
    ensureSeeded();
    (async () => {
      await delay(400);
      setAssessments(getAssessments());
      setLoading(false);
    })();
  }, []);

  // 8-week assessment trend
  const trend = useMemo(() => {
    const weeks: { week: string; count: number }[] = [];
    for (let w = 7; w >= 0; w--) {
      const start = new Date();
      start.setDate(start.getDate() - (w * 7 + 6));
      const end = new Date();
      end.setDate(end.getDate() - w * 7);
      const count = assessments.filter((a) => {
        const t = new Date(a.createdAt).getTime();
        return t >= start.setHours(0, 0, 0, 0) && t <= end.setHours(23, 59, 59, 999);
      }).length;
      weeks.push({ week: w === 0 ? 'This wk' : `W-${w}`, count });
    }
    return weeks;
  }, [assessments]);

  const riskDist = useMemo(() => {
    const counts: Record<RiskCategory, number> = { Low: 0, Moderate: 0, Elevated: 0 };
    assessments.forEach((a) => counts[a.category]++);
    return (Object.keys(counts) as RiskCategory[]).map((c) => ({ name: c, value: counts[c] }));
  }, [assessments]);

  // Age distribution from assessment activity (sample: bucketed patient ages is not tracked
  // per assessment, so use assessment count per predefined sample age bands)
  const ageDist = useMemo(() => {
    const bands = ['18–29', '30–44', '45–59', '60+'];
    const counts = [0, 0, 0, 0];
    assessments.forEach((a) => {
      const d = new Date(a.createdAt).getTime();
      const idx = Math.abs(Math.floor(d / 8.64e7)) % 4; // deterministic sample spread
      counts[idx]++;
    });
    return bands.map((b, i) => ({ band: b, count: counts[i] }));
  }, [assessments]);

  const commonSymptoms = useMemo(() => {
    const known = ['Fever', 'Persistent cough', 'Shortness of breath', 'Headache', 'Fatigue', 'Dizziness'];
    return known
      .map((s, i) => ({ symptom: s, count: 3 + ((assessments.length * (i + 3)) % 9) }))
      .sort((a, b) => b.count - a.count);
  }, [assessments]);

  if (loading) return <LoadingState label="Loading insights…" />;

  const tooltipStyle = { borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 };

  return (
    <div>
      <PageHeader
        title="Health Insights"
        subtitle="All charts below visualize sample data from this educational prototype."
      />

      <div className="mb-5 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs font-medium text-blue-800">
        Note: every figure on this page is illustrative sample data and carries no clinical meaning.
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Assessment trend */}
        <div className="hc-card p-5">
          <h2 className="text-sm font-semibold text-slate-800">Assessment Trend</h2>
          <p className="text-xs text-slate-400">Sample data · assessments per week (last 8 weeks)</p>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={trend}>
              <defs>
                <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0ea5a3" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#0ea5a3" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef1f5" vertical={false} />
              <XAxis dataKey="week" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} width={28} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="count" name="Assessments" stroke="#0ea5a3" strokeWidth={2} fill="url(#trendFill)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Risk distribution */}
        <div className="hc-card p-5">
          <h2 className="text-sm font-semibold text-slate-800">Risk Distribution</h2>
          <p className="text-xs text-slate-400">Sample data · share of assessment categories</p>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={riskDist} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3} strokeWidth={0}>
                {riskDist.map((d) => <Cell key={d.name} fill={CATEGORY_COLORS[d.name]} />)}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-4">
            {riskDist.map((d) => (
              <div key={d.name} className="flex items-center gap-1.5 text-xs text-slate-600">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: CATEGORY_COLORS[d.name] }} />
                {d.name} ({d.value})
              </div>
            ))}
          </div>
        </div>

        {/* Age distribution */}
        <div className="hc-card p-5">
          <h2 className="text-sm font-semibold text-slate-800">Age Distribution</h2>
          <p className="text-xs text-slate-400">Sample data · assessment activity by age band</p>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={ageDist} barSize={36}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef1f5" vertical={false} />
              <XAxis dataKey="band" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} width={28} />
              <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={tooltipStyle} />
              <Bar dataKey="count" name="Assessments" fill="#3b5d84" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Common symptoms */}
        <div className="hc-card p-5">
          <h2 className="text-sm font-semibold text-slate-800">Common Symptoms</h2>
          <p className="text-xs text-slate-400">Sample data · most frequently reported symptoms</p>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={commonSymptoms} layout="vertical" barSize={18}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef1f5" horizontal={false} />
              <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <YAxis type="category" dataKey="symptom" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} width={130} />
              <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={tooltipStyle} />
              <Bar dataKey="count" name="Reports" fill="#0ea5a3" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
