import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { api } from '../api.js';

const BAR_COLORS = ['#9C2B2B', '#1B2A4A', '#B8912F', '#5B6B8C', '#7A2020'];

export default function Results() {
  const [results, setResults] = useState([]);
  const [total, setTotal] = useState(0);
  const [updatedAt, setUpdatedAt] = useState(null);
  const [error, setError] = useState('');

  async function fetchResults() {
    try {
      const res = await api.get('/results');
      setResults(res.data.results);
      setTotal(res.data.totalBallots);
      setUpdatedAt(res.data.updatedAt);
    } catch {
      setError('دریافت نتایج با خطا مواجه شد.');
    }
  }

  useEffect(() => {
    fetchResults();
    const interval = setInterval(fetchResults, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-6 py-14">
      <div className="mb-8 text-center">
        <h1 className="font-display text-2xl font-semibold text-ink">نتایج انتخابات (زنده)</h1>
        <p className="mt-2 font-body text-sm text-ink/60">
          مجموع آرای ثبت‌شده: <span className="font-medium text-ink">{total.toLocaleString('fa-IR')}</span>
        </p>
      </div>

      {error && (
        <p className="mb-6 rounded-md bg-seal/10 px-3 py-2 text-center font-body text-sm text-seal-dark">
          {error}
        </p>
      )}

      <div className="rounded-lg border-2 border-ink/15 bg-white p-6 shadow-sm">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={results} layout="vertical" margin={{ left: 10, right: 30 }}>
            <XAxis type="number" allowDecimals={false} tick={{ fontFamily: 'Vazirmatn', fontSize: 12 }} />
            <YAxis
              type="category"
              dataKey="name"
              width={100}
              tick={{ fontFamily: 'Vazirmatn', fontSize: 13 }}
            />
            <Tooltip
              formatter={(value, name) => [value, 'تعداد آرا']}
              labelStyle={{ fontFamily: 'Vazirmatn' }}
              contentStyle={{ fontFamily: 'Vazirmatn', direction: 'rtl' }}
            />
            <Bar dataKey="votes" radius={[0, 4, 4, 0]}>
              {results.map((_, i) => (
                <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>

        <ul className="mt-6 space-y-3 font-body">
          {results.map((r) => (
            <li key={r.id} className="flex items-center justify-between border-b border-dashed border-ink/10 pb-3">
              <div>
                <p className="font-display font-medium text-ink">{r.name}</p>
                <p className="text-xs text-ink/50">{r.party}</p>
              </div>
              <div className="text-left">
                <p className="font-mono font-medium text-ink">{r.votes}</p>
                <p className="text-xs text-ink/50">{r.percentage}%</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {updatedAt && (
        <p className="mt-4 text-center font-body text-xs text-ink/40">
          آخرین به‌روزرسانی: {new Date(updatedAt).toLocaleTimeString('fa-IR')}
        </p>
      )}
    </div>
  );
}
