import { useEffect, useState } from 'react';
import { api, extractErrorMessage } from '../api.js';

export default function Admin() {
  const [candidates, setCandidates] = useState([]);
  const [name, setName] = useState('');
  const [party, setParty] = useState('');
  const [bio, setBio] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  async function loadCandidates() {
    setLoading(true);
    try {
      const res = await api.get('/candidates');
      setCandidates(res.data.candidates || []);
    } catch (err) {
      setError(extractErrorMessage(err, 'خطا در دریافت فهرست نامزدها'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCandidates();
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    setBusy(true);
    try {
      await api.post('/candidates', { name, party, bio });
      setInfo('نامزد با موفقیت اضافه شد.');
      setName('');
      setParty('');
      setBio('');
      await loadCandidates();
    } catch (err) {
      setError(extractErrorMessage(err, 'خطا در افزودن نامزد'));
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id) {
    setError('');
    setInfo('');
    setDeletingId(id);
    try {
      await api.delete(`/candidates/${id}`);
      setInfo('نامزد حذف شد.');
      await loadCandidates();
    } catch (err) {
      setError(extractErrorMessage(err, 'خطا در حذف نامزد'));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-14">
      <h1 className="text-center font-display text-2xl font-semibold text-ink">
        پنل مدیریت نامزدها
      </h1>
      <p className="mt-2 text-center font-body text-sm text-ink/60">
        افزودن یا حذف نامزدهای رأی‌گیری (این بخش فقط برای مدیر سیستم قابل مشاهده است)
      </p>

      {error && (
        <p className="mt-6 rounded-md bg-seal/10 px-3 py-2 text-center text-sm text-seal-dark">
          {error}
        </p>
      )}
      {info && (
        <p className="mt-6 rounded-md bg-foil/10 px-3 py-2 text-center text-sm text-ink">
          {info}
        </p>
      )}

      {/* Add candidate form */}
      <div className="mt-6 rounded-lg border-2 border-ink/15 bg-white/70 p-6 shadow-sm">
        <h2 className="font-display text-lg font-semibold text-ink">افزودن نامزد جدید</h2>
        <form onSubmit={handleAdd} className="mt-4 space-y-4 font-body">
          <div>
            <label className="mb-1 block text-sm text-ink/70">نام نامزد / فهرست</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-md border border-ink/20 bg-white px-3 py-2 outline-none transition focus:border-seal"
              placeholder="مثلاً: فهرست د"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-ink/70">حزب / گروه (اختیاری)</label>
            <input
              value={party}
              onChange={(e) => setParty(e.target.value)}
              className="w-full rounded-md border border-ink/20 bg-white px-3 py-2 outline-none transition focus:border-seal"
              placeholder="مثلاً: گروه مستقل"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-ink/70">توضیح کوتاه (اختیاری)</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={2}
              className="w-full rounded-md border border-ink/20 bg-white px-3 py-2 outline-none transition focus:border-seal"
              placeholder="محور برنامه..."
            />
          </div>
          <button
            disabled={busy}
            className="w-full rounded-md bg-seal py-2.5 font-medium text-paper transition hover:bg-seal-dark disabled:opacity-60"
          >
            {busy ? 'در حال افزودن...' : 'افزودن نامزد'}
          </button>
        </form>
      </div>

      {/* Candidates list */}
      <div className="mt-8">
        <h2 className="font-display text-lg font-semibold text-ink">فهرست نامزدهای موجود</h2>
        {loading ? (
          <p className="mt-4 font-body text-sm text-ink/60">در حال بارگذاری...</p>
        ) : candidates.length === 0 ? (
          <p className="mt-4 font-body text-sm text-ink/60">هنوز نامزدی ثبت نشده است.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {candidates.map((c) => (
              <li
                key={c.id}
                className="flex items-center justify-between rounded-lg border border-ink/15 bg-white/70 px-4 py-3"
              >
                <div>
                  <p className="font-body font-medium text-ink">{c.name}</p>
                  {c.party && <p className="font-body text-xs text-ink/60">{c.party}</p>}
                  {c.bio && <p className="mt-1 font-body text-xs text-ink/50">{c.bio}</p>}
                </div>
                <button
                  onClick={() => handleDelete(c.id)}
                  disabled={deletingId === c.id}
                  className="rounded-md border border-seal/40 px-3 py-1.5 text-sm text-seal-dark transition hover:bg-seal/10 disabled:opacity-60"
                >
                  {deletingId === c.id ? 'در حال حذف...' : 'حذف'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
