import { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Plus, Users, X } from 'lucide-react';
import { ROUTES } from '../../constants';

const NAV_ITEMS = [
  { label: 'Dashboard', to: ROUTES.HOME, icon: LayoutDashboard },
  { label: 'Patients', to: ROUTES.PATIENTS, icon: Users },
];

export function Sidebar({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const navContent = (
    <div className="flex h-full flex-col bg-sidebar text-white">
      <div className="flex items-center justify-between px-5 py-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
            <Plus className="h-5 w-5 stroke-[2.5]" />
          </div>
          <span className="text-lg font-bold tracking-tight">DScribe</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="mt-2 flex-1 space-y-1 px-3" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const NavIcon = item.icon;
          return (
            <NavLink
              key={item.label}
              to={item.to}
              end={item.to === ROUTES.HOME}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary text-white'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <NavIcon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );

  return (
    <>
      <aside className="hidden w-60 shrink-0 lg:block">{navContent}</aside>

      {isOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-64 max-w-[80vw] shadow-xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
