import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, ChevronDown, LogOut, Menu, Search, User } from 'lucide-react';
import { ROUTES } from '../../constants';
import { usePatientsQuery } from '../../features/patients/hooks/usePatients';
import { Logo } from '../common/Logo';
import { ProfileModal } from './ProfileModal';

export function Header({ onOpenSidebar }) {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const { data: recentData } = usePatientsQuery({ page: 1, limit: 3 });
  const recentPatients = recentData?.items ?? [];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileMenuOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setNotificationsOpen(false);
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const trimmed = searchTerm.trim();
    if (trimmed) {
      navigate(`${ROUTES.PATIENTS}?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate(ROUTES.PATIENTS);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
        <div className="flex flex-1 items-center gap-3">
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Open navigation menu"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="lg:hidden">
            <Logo variant="dark" compact />
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="relative hidden w-full max-w-md sm:block"
          >
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchTerm}
              maxLength={80}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search patients..."
              aria-label="Global patient search"
              className="w-full rounded-full border border-transparent bg-slate-100/80 py-2 pl-9 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </form>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                setNotificationsOpen((prev) => !prev);
                setProfileMenuOpen(false);
              }}
              aria-label="Notifications"
              className="relative rounded-full p-2 text-slate-600 hover:bg-slate-100"
            >
              <Bell className="h-5 w-5" />
              {recentPatients.length > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-primary ring-2 ring-white" />
              )}
            </button>

            {notificationsOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Recent Admissions
                  </span>
                  <Link
                    to={ROUTES.PATIENTS}
                    onClick={() => setNotificationsOpen(false)}
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    View all
                  </Link>
                </div>
                {recentPatients.length === 0 ? (
                  <p className="py-4 text-center text-xs text-muted">
                    No recent patient activity.
                  </p>
                ) : (
                  <ul className="mt-2 divide-y divide-slate-100">
                    {recentPatients.map((p) => (
                      <li key={p.id} className="py-2">
                        <Link
                          to={ROUTES.patientDetail(p.id)}
                          onClick={() => setNotificationsOpen(false)}
                          className="block rounded-lg px-2 py-1 hover:bg-slate-50"
                        >
                          <p className="truncate text-sm font-medium text-slate-900">
                            {p.name}
                          </p>
                          <p className="text-xs text-muted">
                            {p.ward_name} · {p.status}
                          </p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => {
                setProfileMenuOpen((prev) => !prev);
                setNotificationsOpen(false);
              }}
              aria-label="User profile menu"
              aria-expanded={profileMenuOpen}
              className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1 pl-1 pr-2.5 hover:bg-slate-100"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                JD
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
            </button>

            {profileMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg">
                <div className="border-b border-slate-100 px-3.5 py-2">
                  <p className="text-xs font-semibold text-slate-900">
                    Dr. Jayesh Deshmukh
                  </p>
                  <p className="text-[11px] text-muted">Staff (Demo)</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    setProfileModalOpen(true);
                  }}
                  className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                >
                  <User className="h-4 w-4 text-slate-500" />
                  <span>View Profile</span>
                </button>
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen(false)}
                  className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-sm text-error hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Log Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <ProfileModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
      />
    </>
  );
}
