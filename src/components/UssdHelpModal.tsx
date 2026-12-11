import React from 'react';
import { X } from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';

interface UssdHelpModalProps {
  t: TranslationBundle;
  open: boolean;
  onClose: () => void;
}

export const UssdHelpModal: React.FC<UssdHelpModalProps> = ({
  t,
  open,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ussd-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
    >
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <h2 id="ussd-modal-title" className="text-lg font-bold text-slate-900">
            {t.ussdTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.ussdClose}
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed">{t.ussdDesc}</p>

        <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-slate-50">
          <div className="p-4 flex items-center justify-between gap-4">
            <span className="text-sm font-medium text-slate-700">
              {t.ussdCodeLabel}
            </span>
            <span className="font-mono text-base font-semibold text-slate-900">
              *99*260#
            </span>
          </div>
          <div className="p-4 flex items-center justify-between gap-4">
            <span className="text-sm font-medium text-slate-700">
              {t.ussdSmsLabel}
            </span>
            <span className="font-mono text-sm font-semibold text-slate-900">
              DUTY ON → 9220592205
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[44px] px-4 py-2.5 bg-blue-900 hover:bg-blue-950 text-white text-sm font-semibold rounded-xl cursor-pointer"
        >
          {t.ussdClose}
        </button>
      </div>
    </div>
  );
};
