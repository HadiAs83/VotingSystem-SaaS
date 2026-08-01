import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <div className="relative overflow-hidden rounded-lg border-2 border-ink/15 bg-white/60 px-8 py-14 text-center shadow-sm">
        <div className="absolute inset-0 bg-paper-texture bg-paper-grain opacity-40" />
        <div className="relative">
          <span className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full border-2 border-foil text-foil">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
              <path
                d="M4 10L12 4L20 10V20H4V10Z"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
              <path d="M9 20V13H15V20" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          </span>

          <h1 className="font-display text-4xl font-semibold leading-tight text-ink">
            رأی شما، مُهر تعیین‌کننده‌ی آینده
          </h1>
          <p className="mx-auto mt-4 max-w-xl font-body text-ink/70">
            یک برگه‌ی رأی دیجیتال، امن و شفاف. هر شهروند تنها یک بار می‌تواند مُهر خود را
            روی برگه بزند و نتیجه بلافاصله در بخش نتایج به‌صورت عمومی قابل مشاهده است.
          </p>

          <div className="mt-9 flex items-center justify-center gap-4">
            {user ? (
              <Link
                to="/vote"
                className="rounded-md bg-seal px-7 py-3 font-body font-medium text-paper shadow-sm transition hover:bg-seal-dark"
              >
                ثبت رأی
              </Link>
            ) : (
              <Link
                to="/login"
                className="rounded-md bg-seal px-7 py-3 font-body font-medium text-paper shadow-sm transition hover:bg-seal-dark"
              >
                ورود و ثبت‌نام
              </Link>
            )}
            <Link
              to="/results"
              className="rounded-md border border-ink/25 px-7 py-3 font-body text-ink transition hover:border-ink"
            >
              مشاهده‌ی نتایج
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-5 font-body sm:grid-cols-3">
        {[
          { title: 'یک نفر، یک رأی', desc: 'هر کد ملی فقط یک‌بار امکان ثبت رأی دارد.' },
          { title: 'رازداری آرا', desc: 'رأی شما از هویت شما جدا و ناشناس ثبت می‌شود.' },
          { title: 'شفافیت زنده', desc: 'نتایج به‌صورت لحظه‌ای و عمومی قابل مشاهده است.' },
        ].map((item) => (
          <div key={item.title} className="rounded-lg border border-ink/10 bg-white/50 p-5">
            <h3 className="font-display text-base font-semibold text-ink">{item.title}</h3>
            <p className="mt-1.5 text-sm text-ink/65">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
