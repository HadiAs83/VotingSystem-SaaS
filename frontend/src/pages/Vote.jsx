import { useEffect, useState } from 'react';
import { api, extractErrorMessage } from '../api.js';

export default function Vote() {
  const [candidates, setCandidates] = useState([]);
  const [selected, setSelected] = useState(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    Promise.all([api.get('/candidates'), api.get('/votes/status')])
      .then(([candRes, statusRes]) => {
        setCandidates(candRes.data.candidates);
        setHasVoted(statusRes.data.hasVoted);
      })
      .catch((err) => setError(extractErrorMessage(err, 'بارگذاری اطلاعات با خطا مواجه شد')))
      .finally(() => setLoading(false));
  }, []);

  async function castVote() {
    if (!selected) return;
    setBusy(true);
    setError('');
    try {
      await api.post('/votes', { candidateId: selected });
      setHasVoted(true);
      // Client-side receipt code for the voter's own records -- generated locally,
      // never sent back to the server, so it cannot be used to de-anonymize the ballot.
      setReceipt(Math.random().toString(36).slice(2, 10).toUpperCase());
    } catch (err) {
      setError(extractErrorMessage(err));
      if (err?.response?.status === 409) setHasVoted(true);
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return <p className="mx-auto max-w-2xl px-6 py-16 text-center font-body text-ink/60">در حال بارگذاری برگه‌ی رأی...</p>;
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-14">
      <h1 className="mb-8 text-center font-display text-2xl font-semibold text-ink">
        برگه‌ی رأی رسمی
      </h1>

      <div className="relative rounded-lg border-2 border-ink/20 bg-white shadow-md">
        <div className="perforated-edge rounded-t-lg bg-paper" />

        <div className="px-8 py-8">
          <p className="mb-6 border-b border-dashed border-ink/20 pb-4 text-center font-body text-sm text-ink/60">
            یکی از فهرست‌های زیر را انتخاب و مُهر کنید. پس از ثبت، امکان تغییر رأی وجود ندارد.
          </p>

          {hasVoted ? (
            <div className="relative py-10 text-center">
              <div className="stamp-animate mx-auto flex h-32 w-32 items-center justify-center rounded-full border-4 border-seal text-seal">
                <div className="flex flex-col items-center">
                  <span className="font-display text-lg font-bold leading-none">ثبت شد</span>
                  <span className="mt-1 text-[10px] font-body">رأی شما محفوظ است</span>
                </div>
              </div>
              {receipt && (
                <p className="mt-6 font-body text-sm text-ink/60">
                  کد پیگیری شخصی شما (فقط برای یادداشت شما، غیرقابل ردیابی به رأی):{' '}
                  <span className="font-mono font-medium text-ink">{receipt}</span>
                </p>
              )}
              {!receipt && (
                <p className="mt-6 font-body text-sm text-ink/60">
                  شما پیش‌تر در این انتخابات رأی داده‌اید.
                </p>
              )}
            </div>
          ) : (
            <>
              <ul className="divide-y divide-dashed divide-ink/15">
                {candidates.map((c) => (
                  <li key={c.id}>
                    <button
                      onClick={() => setSelected(c.id)}
                      className="flex w-full items-center justify-between gap-4 py-4 text-right transition hover:bg-paper/60"
                    >
                      <span>
                        <span className="block font-display text-base font-semibold text-ink">
                          {c.name}
                        </span>
                        <span className="block font-body text-xs text-ink/55">{c.party}</span>
                        {c.bio && (
                          <span className="mt-0.5 block font-body text-xs text-ink/45">
                            {c.bio}
                          </span>
                        )}
                      </span>
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 transition ${
                          selected === c.id
                            ? 'border-seal bg-seal/10 text-seal'
                            : 'border-ink/25 text-transparent'
                        }`}
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                          <path
                            d="M5 13l4 4L19 7"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>

              {error && (
                <p className="mt-5 rounded-md bg-seal/10 px-3 py-2 text-center font-body text-sm text-seal-dark">
                  {error}
                </p>
              )}

              <button
                onClick={castVote}
                disabled={!selected || busy}
                className="mt-7 w-full rounded-md bg-seal py-3 font-body font-medium text-paper transition hover:bg-seal-dark disabled:cursor-not-allowed disabled:opacity-40"
              >
                {busy ? 'در حال ثبت مُهر...' : 'مُهر و ثبت نهایی رأی'}
              </button>
            </>
          )}
        </div>

        <div className="perforated-edge rounded-b-lg bg-paper" />
      </div>
    </div>
  );
}
