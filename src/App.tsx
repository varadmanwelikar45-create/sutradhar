import { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { Loader2 } from 'lucide-react';
import { Header } from './components/Header';
import { UssdHelpModal } from './components/UssdHelpModal';
import { WorkerHome } from './components/WorkerHome';
import { WorkerLogin } from './components/WorkerLogin';
import { auth } from './firebase';
import { TRANSLATIONS } from './i18n/translations';
import {
  acceptOrDeclineJob,
  completeWorkerJob,
  fetchWorkerJobs,
  fetchWorkerProfile,
  seedSampleJobsForWorker,
  signOutWorkerAccount,
  updateWorkerDuty,
} from './services/workerService';
import type { JobRequest, LanguageCode, WorkerProfile } from './types/worker';

const STORAGE_LANG_KEY = 'sutradhar_lang';
const STORAGE_LOW_DATA_KEY = 'sutradhar_low_data';

export default function App() {
  const [lang, setLang] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem(STORAGE_LANG_KEY);
    return saved === 'hi' || saved === 'mr' ? saved : 'en';
  });

  const [lowDataMode, setLowDataMode] = useState<boolean>(() => {
    return localStorage.getItem(STORAGE_LOW_DATA_KEY) === 'true';
  });

  const [authReady, setAuthReady] = useState(false);
  const [worker, setWorker] = useState<WorkerProfile | null>(null);
  const [jobs, setJobs] = useState<JobRequest[]>([]);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [ussdModalOpen, setUssdModalOpen] = useState(false);
  const isRegisteringRef = useRef(false);

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    localStorage.setItem(STORAGE_LANG_KEY, lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem(STORAGE_LOW_DATA_KEY, String(lowDataMode));
  }, [lowDataMode]);

  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!active) return;

      if (!firebaseUser) {
        setWorker(null);
        setJobs([]);
        setLoadingProfile(false);
        setAuthReady(true);
        return;
      }

      if (isRegisteringRef.current) {
        setAuthReady(true);
        return;
      }

      setLoadingProfile(true);
      try {
        const [profile, loadedJobs] = await Promise.all([
          fetchWorkerProfile(firebaseUser.uid),
          fetchWorkerJobs(firebaseUser.uid),
        ]);
        if (!active) return;
        if (profile) {
          setWorker(profile);
          setJobs(loadedJobs);
        } else {
          setWorker(null);
          setJobs([]);
        }
      } finally {
        if (active) {
          setLoadingProfile(false);
          setAuthReady(true);
        }
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const handleToggleDuty = async () => {
    if (!worker) return;
    const nextDuty = !worker.onDuty;
    setWorker((prev) => (prev ? { ...prev, onDuty: nextDuty } : null));
    await updateWorkerDuty(worker.id, nextDuty);
  };

  const handleAcceptJob = async (jobId: string) => {
    if (!worker) return;
    setJobs((prev) =>
      prev.map((j) => (j.id === jobId ? { ...j, status: 'accepted' } : j))
    );
    await acceptOrDeclineJob(worker.id, jobId, 'accepted');
  };

  const handleDeclineJob = async (jobId: string) => {
    if (!worker) return;
    setJobs((prev) =>
      prev.map((j) => (j.id === jobId ? { ...j, status: 'declined' } : j))
    );
    await acceptOrDeclineJob(worker.id, jobId, 'declined');
  };

  const handleCompleteJob = async (jobId: string) => {
    if (!worker) return;
    const target = jobs.find((j) => j.id === jobId);
    if (!target) return;

    setJobs((prev) =>
      prev.map((j) => (j.id === jobId ? { ...j, status: 'completed' } : j))
    );
    setWorker((prev) =>
      prev
        ? {
            ...prev,
            earningsToday: prev.earningsToday + target.payoutInr,
            completedJobs: prev.completedJobs + 1,
          }
        : null
    );
    await completeWorkerJob(worker.id, jobId, target.payoutInr);
  };

  const handleResetJobs = async () => {
    if (!worker) return;
    const created = await seedSampleJobsForWorker(worker.id, worker.ward);
    setJobs((prev) => [...created, ...prev]);
  };

  const handleRegisteredProfile = async (profile: WorkerProfile) => {
    setWorker(profile);
    const loadedJobs = await fetchWorkerJobs(profile.id);
    setJobs(loadedJobs);
  };

  const handleSignOut = async () => {
    await signOutWorkerAccount();
    setWorker(null);
    setJobs([]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B1120] text-slate-100 bg-[radial-gradient(ellipse_at_top_left,_rgba(30,64,175,0.22),_transparent_55%)]">
      <Header
        t={t}
        isSignedIn={Boolean(worker)}
        onOpenOfflineHelp={() => setUssdModalOpen(true)}
        onSignOut={() => {
          void handleSignOut();
        }}
      />

      <div className="flex-1">
        {!authReady || loadingProfile ? (
          <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-slate-300">
            <Loader2 className="w-7 h-7 animate-spin text-amber-400" aria-hidden="true" />
            <p className="text-sm font-medium">{t.loadingAccount}</p>
          </div>
        ) : !worker ? (
          <WorkerLogin
            t={t}
            lang={lang}
            onChangeLang={setLang}
            lowDataMode={lowDataMode}
            onToggleLowData={() => setLowDataMode((prev) => !prev)}
            onRegistrationStart={() => {
              isRegisteringRef.current = true;
            }}
            onRegistrationEnd={() => {
              isRegisteringRef.current = false;
            }}
            onRegisteredProfile={(profile) => {
              void handleRegisteredProfile(profile);
            }}
          />
        ) : (
          <WorkerHome
            t={t}
            lang={lang}
            onChangeLang={setLang}
            worker={worker}
            onToggleDuty={() => {
              void handleToggleDuty();
            }}
            jobs={jobs}
            onAcceptJob={(id) => {
              void handleAcceptJob(id);
            }}
            onDeclineJob={(id) => {
              void handleDeclineJob(id);
            }}
            onCompleteJob={(id) => {
              void handleCompleteJob(id);
            }}
            onResetJobs={() => {
              void handleResetJobs();
            }}
          />
        )}
      </div>

      <footer className="border-t border-slate-800/80 bg-[#0B1120]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
          <span>
            {t.brandName} · {t.heroSubtitle}
          </span>
          <button
            type="button"
            onClick={() => setUssdModalOpen(true)}
            className="text-slate-300 hover:text-white hover:underline cursor-pointer"
          >
            {t.ussdTitle}
          </button>
        </div>
      </footer>

      <UssdHelpModal
        t={t}
        open={ussdModalOpen}
        onClose={() => setUssdModalOpen(false)}
      />
    </div>
  );
}
