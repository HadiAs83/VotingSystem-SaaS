import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, extractErrorMessage } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

export default function Auth() {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [nationalId, setNationalId] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    setBusy(true);
    try {
      if (mode === 'register') {
        await api.post('/auth/register', { nationalId, fullName, password });
        setInfo('ثبت‌نام با موفقیت انجام شد. اکنون وارد شوید.');
        setMode('login');
        setPassword('');
      } else {
        const res = await api.post('/auth/login', { nationalId, password });
        login(res.data.token, res.data.user);
        navigate('/vote');
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-6 py-14">
      <div className="rounded-lg border-2 border-ink/15 bg-white/70 p-8 shadow-sm">
        <h1 className="text-center font-display text-2xl font-semibold text-ink">
          {mode === 'login' ? 'ورود شهروندان' : 'ثبت‌نام شهروند جدید'}
        </h1>

        <div className="mx-auto mt-5 flex w-fit rounded-md border border-ink/15 p-1 font-body text-sm">
          <button
            onClick={() => {
              setMode('login');
              setError('');
              setInfo('');
            }}
            className={`rounded px-4 py-1.5 transition ${
              mode === 'login' ? 'bg-ink text-paper' : 'text-ink/70'
            }`}
          >
            ورود
          </button>
          <button
            onClick={() => {
              setMode('register');
              setError('');
              setInfo('');
            }}
            className={`rounded px-4 py-1.5 transition ${
              mode === 'register' ? 'bg-ink text-paper' : 'text-ink/70'
            }`}
          >
            ثبت‌نام
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4 font-body">
          {mode === 'register' && (
            <div>
              <label className="mb-1 block text-sm text-ink/70">نام و نام خانوادگی</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-md border border-ink/20 bg-white px-3 py-2 outline-none transition focus:border-seal"
                placeholder="مثلاً: سارا احمدی"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-sm text-ink/70">کد ملی</label>
            <input
              required
              value={nationalId}
              onChange={(e) => setNationalId(e.target.value)}
              className="w-full rounded-md border border-ink/20 bg-white px-3 py-2 outline-none transition focus:border-seal"
              placeholder="۱۰ رقم"
              dir="ltr"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm text-ink/70">رمز عبور</label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              className="w-full rounded-md border border-ink/20 bg-white px-3 py-2 outline-none transition focus:border-seal"
              placeholder="حداقل ۶ کاراکتر"
              dir="ltr"
            />
          </div>

          {error && (
            <p className="rounded-md bg-seal/10 px-3 py-2 text-sm text-seal-dark">{error}</p>
          )}
          {info && (
            <p className="rounded-md bg-foil/10 px-3 py-2 text-sm text-foil-light text-ink">
              {info}
            </p>
          )}

          <button
            disabled={busy}
            className="w-full rounded-md bg-seal py-2.5 font-medium text-paper transition hover:bg-seal-dark disabled:opacity-60"
          >
            {busy ? 'در حال پردازش...' : mode === 'login' ? 'ورود' : 'ثبت‌نام'}
          </button>
        </form>

        <p className="mt-4 text-center font-body text-xs text-ink/50">
          حساب مدیر پیش‌فرض برای آزمایش: کد ملی «admin» / رمز «admin123»
        </p>
      </div>
    </div>
  );
}
