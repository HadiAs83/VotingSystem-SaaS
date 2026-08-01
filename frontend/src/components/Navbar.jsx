import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="border-b-2 border-ink/10 bg-paper">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-foil text-foil">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M4 10L12 4L20 10V20H4V10Z"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path d="M9 20V13H15V20" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </span>
          <span className="font-display text-lg font-semibold text-ink">
            سامانه رأی‌گیری الکترونیک
          </span>
        </Link>

        <nav className="flex items-center gap-6 font-body text-sm">
          <Link to="/results" className="text-ink/80 transition hover:text-seal">
            نتایج
          </Link>
          {user ? (
            <>
              <Link to="/vote" className="text-ink/80 transition hover:text-seal">
                رأی‌گیری
              </Link>
              {user.role === 'admin' && (
                <Link to="/admin" className="text-ink/80 transition hover:text-seal">
                  پنل ادمین
                </Link>
              )}
              <span className="hidden text-ink/50 sm:inline">|</span>
              <span className="hidden text-ink/70 sm:inline">{user.fullName}</span>
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="rounded-md border border-ink/20 px-3 py-1.5 text-ink transition hover:border-seal hover:text-seal"
              >
                خروج
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="rounded-md bg-ink px-4 py-1.5 text-paper transition hover:bg-ink-light"
            >
              ورود
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
