import { useEffect } from 'react';
import { Building2, Mail, ShieldCheck, X } from 'lucide-react';
import { Button } from '../common/Button';

export function ProfileModal({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close profile modal"
          className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-bold text-white">
            JD
          </div>
          <div>
            <h2
              id="profile-modal-title"
              className="text-lg font-bold text-slate-900"
            >
              Dr. Jayesh Deshmukh
            </h2>
            <p className="text-sm text-muted">Admission Coordinator</p>
          </div>
        </div>

        <div className="mt-5 space-y-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4 text-sm">
          <div className="flex items-center gap-2.5 text-slate-700">
            <Mail className="h-4 w-4 text-primary" />
            <span>jayesh.deshmukh@dscribe.demo</span>
          </div>
          <div className="flex items-center gap-2.5 text-slate-700">
            <Building2 className="h-4 w-4 text-primary" />
            <span>Hospital Administration</span>
          </div>
          <div className="flex items-center gap-2.5 text-slate-700">
            <ShieldCheck className="h-4 w-4 text-success" />
            <span>Demo Staff Account (No Auth Mode)</span>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
