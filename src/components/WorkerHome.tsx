import React, { useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  PhoneCall,
  Power,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';
import type { JobRequest, LanguageCode, WorkerProfile } from '../types/worker';

interface WorkerHomeProps {
  t: TranslationBundle;
  lang: LanguageCode;
  onChangeLang: (lang: LanguageCode) => void;
  worker: WorkerProfile;
  onToggleDuty: () => void;
  jobs: JobRequest[];
  onAcceptJob: (jobId: string) => void;
  onDeclineJob: (jobId: string) => void;
  onCompleteJob: (jobId: string) => void;
  onResetJobs: () => void;
}

export const WorkerHome: React.FC<WorkerHomeProps> = ({
  t,
  lang,
  onChangeLang,
  worker,
  onToggleDuty,
  jobs,
  onAcceptJob,
  onDeclineJob,
  onCompleteJob,
  onResetJobs,
}) => {
  const [otpInputs, setOtpInputs] = useState<Record<string, string>>({});
  const [otpErrors, setOtpErrors] = useState<Record<string, boolean>>({});

  const visibleJobs = jobs.filter((job) => job.status !== 'declined');

  const handleCompleteSubmit = (job: JobRequest) => {
    const entered = (otpInputs[job.id] ?? '').trim();
    if (entered !== job.startOtp) {
      setOtpErrors((prev) => ({ ...prev, [job.id]: true }));
      return;
    }
    setOtpErrors((prev) => ({ ...prev, [job.id]: false }));
    onCompleteJob(job.id);
  };

  return (
    <main id="top" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Worker Summary Header */}
      <section className="bg-white text-slate-900 border border-slate-200/90 rounded-3xl p-6 sm:p-8 space-y-6 shadow-[0_24px_60px_-15px_rgba(2,6,23,0.75)]">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div className="space-y-1.5">
            <p className="text-sm text-slate-600">{t.homeWelcome}</p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {worker.name}
            </h1>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-slate-600 pt-1">
              <span className="font-mono text-slate-900">{worker.workerCode}</span>
              <span aria-hidden="true">·</span>
              <span>{worker.email}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">+91 {worker.phone}</span>
              <span aria-hidden="true">·</span>
              <span>{t.skills[worker.skill]}</span>
              <span aria-hidden="true">·</span>
              <span>{worker.ward}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-emerald-800 font-medium">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                {t.homeVerified}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Language selection"
              className="inline-flex items-center p-1 bg-slate-100 rounded-lg"
            >
              {(['en', 'hi', 'mr'] as LanguageCode[]).map((code) => {
                const label =
                  code === 'en' ? 'English' : code === 'hi' ? 'हिन्दी' : 'मराठी';
                const active = lang === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onChangeLang(code)}
                    className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onToggleDuty}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                worker.onDuty
                  ? 'bg-emerald-700 hover:bg-emerald-800 text-white focus-visible:ring-emerald-700'
                  : 'bg-slate-200 hover:bg-slate-300 text-slate-900 focus-visible:ring-slate-600'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              <span>{worker.onDuty ? t.dutyOnLabel : t.dutyOffLabel}</span>
            </button>
          </div>
        </div>

        {/* 3-Column Metric Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border border-slate-200 rounded-xl bg-slate-50/70">
          <div className="p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-600">{t.statEarnings}</p>
            <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900">
              ₹{worker.earningsToday}
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-600">{t.statCompleted}</p>
            <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900">
              {worker.completedJobs}
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-600">{t.statShare}</p>
            <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900">
              88%{' '}
              <span className="text-xs font-sans font-medium text-slate-600">
                · {t.statShareSub}
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* Nearby Service Requests */}
      <section aria-labelledby="jobs-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="jobs-heading" className="text-xl font-bold text-white">
              {t.jobsHeading}
            </h2>
            <p className="text-sm text-slate-300">{t.jobsSubheading}</p>
          </div>
          <button
            type="button"
            onClick={onResetJobs}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-400 hover:underline cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.resetDemoJobs}</span>
          </button>
        </div>

        {!worker.onDuty ? (
          <div className="bg-white text-slate-900 border border-slate-200 rounded-3xl p-8 text-center space-y-4 shadow-[0_24px_60px_-15px_rgba(2,6,23,0.75)]">
            <p className="text-sm text-slate-700 max-w-md mx-auto">
              {t.jobsOffDutyNotice}
            </p>
            <button
              type="button"
              onClick={onToggleDuty}
              className="min-h-[44px] px-5 py-2.5 bg-blue-800 hover:bg-blue-900 text-white text-sm font-semibold rounded-xl shadow-[0_4px_0_0_#1e3a8a] active:translate-y-[2px] cursor-pointer"
            >
              {t.dutySwitchToOn}
            </button>
          </div>
        ) : visibleJobs.length === 0 ? (
          <div className="bg-white text-slate-900 border border-slate-200 rounded-3xl p-8 text-center space-y-4 shadow-[0_24px_60px_-15px_rgba(2,6,23,0.75)]">
            <p className="text-sm text-slate-600">{t.jobsEmpty}</p>
            <button
              type="button"
              onClick={onResetJobs}
              className="min-h-[44px] px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-medium rounded-xl cursor-pointer"
            >
              {t.resetDemoJobs}
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 bg-white text-slate-900 border border-slate-200 rounded-3xl overflow-hidden shadow-[0_24px_60px_-15px_rgba(2,6,23,0.75)]">
            {visibleJobs.map((job) => (
              <div
                key={job.id}
                className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5"
              >
                <div className="space-y-1.5">
                  <h3 className="text-base font-semibold text-slate-900">
                    {job.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-slate-600">
                    <span>{job.customerName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                      {job.area} ({job.distanceKm} km)
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{job.scheduledFor}</span>
                  </div>
                  <p className="text-sm font-mono tabular-nums font-semibold text-slate-900 pt-0.5">
                    ₹{job.payoutInr}
                  </p>
                </div>

                {/* Action Zone */}
                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  {job.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        onClick={() => onDeclineJob(job.id)}
                        className="min-h-[44px] px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {t.declineJob}
                      </button>
                      <button
                        type="button"
                        onClick={() => onAcceptJob(job.id)}
                        className="min-h-[44px] px-5 py-2 text-sm font-semibold text-white bg-blue-900 hover:bg-blue-950 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {t.acceptJob}
                      </button>
                    </>
                  )}

                  {job.status === 'accepted' && (
                    <div className="flex flex-wrap items-center gap-2.5">
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            inputMode="numeric"
                            maxLength={4}
                            value={otpInputs[job.id] ?? ''}
                            onChange={(e) => {
                              const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                              setOtpInputs((prev) => ({ ...prev, [job.id]: val }));
                              setOtpErrors((prev) => ({ ...prev, [job.id]: false }));
                            }}
                            placeholder={`${t.enterStartOtp} (${job.startOtp})`}
                            aria-label={t.enterStartOtp}
                            className="min-h-[44px] w-48 px-3 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-800"
                          />
                          <button
                            type="button"
                            onClick={() => handleCompleteSubmit(job)}
                            className="min-h-[44px] px-4 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                          >
                            {t.markComplete}
                          </button>
                        </div>
                        <span className="mt-1 text-xs text-slate-600 inline-flex items-center gap-1">
                          <PhoneCall className="w-3 h-3" aria-hidden="true" />
                          {otpErrors[job.id]
                            ? `${t.enterStartOtp}: ${job.startOtp}`
                            : t.jobAcceptedLabel}
                        </span>
                      </div>
                    </div>
                  )}

                  {job.status === 'completed' && (
                    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-800">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      {t.jobCompletedLabel}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
};
