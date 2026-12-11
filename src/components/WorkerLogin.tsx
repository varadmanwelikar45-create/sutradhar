import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  LogIn,
  Mic,
  MicOff,
  Wifi,
} from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';
import {
  registerWorkerAccount,
  signInWorkerAccount,
} from '../services/workerService';
import type {
  AuthTab,
  LanguageCode,
  ServiceCategory,
  WorkerProfile,
} from '../types/worker';
import { CooperativeScene3D } from './CooperativeScene3D';

interface WorkerLoginProps {
  t: TranslationBundle;
  lang: LanguageCode;
  onChangeLang: (lang: LanguageCode) => void;
  lowDataMode: boolean;
  onToggleLowData: () => void;
  onRegistrationStart: () => void;
  onRegistrationEnd: () => void;
  onRegisteredProfile: (worker: WorkerProfile) => void;
}

interface SpeechRecognitionResultLike {
  [index: number]: { transcript: string };
}

interface SpeechRecognitionEventLike {
  results: {
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

const SERVICE_CATEGORIES: ServiceCategory[] = [
  'Electrical',
  'Plumbing',
  'Carpentry',
  'Household Care',
  'Appliance Repair',
  'Rural & Agri Aid',
];

function getAuthErrorCode(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    return String((error as { code: unknown }).code);
  }
  return '';
}

export const WorkerLogin: React.FC<WorkerLoginProps> = ({
  t,
  lang,
  onChangeLang,
  lowDataMode,
  onToggleLowData,
  onRegistrationStart,
  onRegistrationEnd,
  onRegisteredProfile,
}) => {
  const [activeTab, setActiveTab] = useState<AuthTab>('login');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [listeningField, setListeningField] = useState<'phone' | 'name' | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Returning worker Email + Password login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // New worker registration state (Name, Email, Phone Number, Password, Skill, Ward)
  const [fullName, setFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [skill, setSkill] = useState<ServiceCategory>('Electrical');
  const [ward, setWard] = useState('');

  const handleTabChange = (tab: AuthTab) => {
    setActiveTab(tab);
    setErrorMsg(null);
    setVoiceNotice(null);
  };

  const triggerVoiceInput = (field: 'phone' | 'name') => {
    setVoiceNotice(null);
    setErrorMsg(null);

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceNotice(t.voiceUnsupported);
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = lang === 'hi' ? 'hi-IN' : lang === 'mr' ? 'mr-IN' : 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setListeningField(field);

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript ?? '';
      if (field === 'phone') {
        const digits = transcript.replace(/\D/g, '').slice(-10);
        if (digits) {
          setRegPhone(digits);
        }
      } else {
        setFullName(transcript.trim());
      }
      setListeningField(null);
    };

    recognition.onerror = () => {
      setListeningField(null);
      setVoiceNotice(t.voiceUnsupported);
    };

    recognition.onend = () => {
      setListeningField(null);
    };

    try {
      recognition.start();
    } catch {
      setListeningField(null);
      setVoiceNotice(t.voiceUnsupported);
    }
  };

  const mapAuthErrorToMessage = (error: unknown): string => {
    const code = getAuthErrorCode(error);
    if (
      code === 'auth/invalid-credential' ||
      code === 'auth/wrong-password' ||
      code === 'auth/user-not-found'
    ) {
      return t.errAuthInvalidCredentials;
    }
    if (code === 'auth/email-already-in-use') {
      return t.errAuthEmailInUse;
    }
    if (code === 'auth/operation-not-allowed') {
      return t.errAuthOperationNotAllowed;
    }
    if (code === 'auth/weak-password') {
      return t.errInvalidPassword;
    }
    if (code === 'auth/invalid-email') {
      return t.errInvalidEmail;
    }
    return t.errAuthGeneric;
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const emailTrimmed = loginEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
      setErrorMsg(t.errInvalidEmail);
      return;
    }
    if (loginPassword.length < 6) {
      setErrorMsg(t.errInvalidPassword);
      return;
    }

    setSubmitting(true);
    try {
      await signInWorkerAccount(emailTrimmed, loginPassword);
    } catch (error) {
      setErrorMsg(mapAuthErrorToMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanedPhone = regPhone.replace(/\D/g, '');
    const emailTrimmed = regEmail.trim();

    if (fullName.trim().length < 2) {
      setErrorMsg(t.errInvalidName);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
      setErrorMsg(t.errInvalidEmail);
      return;
    }
    if (cleanedPhone.length !== 10 || !/^[6-9]\d{9}$/.test(cleanedPhone)) {
      setErrorMsg(t.errInvalidPhone);
      return;
    }
    if (regPassword.length < 6) {
      setErrorMsg(t.errInvalidPassword);
      return;
    }

    setSubmitting(true);
    onRegistrationStart();
    try {
      const profile = await registerWorkerAccount({
        name: fullName,
        email: emailTrimmed,
        phone: cleanedPhone,
        password: regPassword,
        skill,
        ward,
      });
      onRegisteredProfile(profile);
    } catch (error) {
      setErrorMsg(mapAuthErrorToMessage(error));
    } finally {
      onRegistrationEnd();
      setSubmitting(false);
    }
  };

  return (
    <main
      id="top"
      className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Column: Headline + Interactive 3D Cooperative Centerpiece */}
        <section id="cooperative" className="lg:col-span-6 space-y-5">
          <div className="space-y-3">
            <h1 className="text-3xl sm:text-4xl lg:text-[2.85rem] font-bold tracking-tight text-white leading-[1.12] [text-wrap:balance]">
              {t.heroTitle}
            </h1>
            <p className="text-base sm:text-lg font-medium text-slate-300">
              {t.heroSubtitle}
            </p>
          </div>

          <CooperativeScene3D lowDataMode={lowDataMode} />
        </section>

        {/* Right Column: Tactile 3D-Elevated Worker Login Surface */}
        <section aria-label={t.loginHeading} className="lg:col-span-6">
          <div className="relative bg-white text-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-[0_28px_65px_-12px_rgba(2,6,23,0.85),0_8px_20px_-6px_rgba(30,64,175,0.22)]">
            {/* Workspace Toolbar: Language Switcher & Low-Data Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-slate-200">
              <div
                role="group"
                aria-label="Language selection"
                className="inline-flex items-center p-1 bg-slate-100 rounded-xl shadow-inner"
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
                      className={`px-3 py-1.5 min-h-[36px] text-xs font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-800 ${
                        active
                          ? 'bg-white text-slate-900 shadow-[0_2px_6px_rgba(15,23,42,0.12)]'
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
                onClick={onToggleLowData}
                aria-pressed={lowDataMode}
                className={`inline-flex items-center gap-2 px-3 py-1.5 min-h-[36px] text-xs font-semibold rounded-xl border transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-800 ${
                  lowDataMode
                    ? 'bg-amber-50 border-amber-300 text-amber-900 shadow-xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-[0_2px_0_0_#e2e8f0] active:translate-y-[1px] active:shadow-none'
                }`}
              >
                <Wifi className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lowDataMode ? t.lowDataActive : t.lowDataLabel}</span>
              </button>
            </div>

            {/* Login Heading */}
            <div className="mb-6">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                {t.loginHeading}
              </h2>
              <p className="mt-1 text-sm text-slate-600">{t.loginSubheading}</p>
            </div>

            {/* Auth Method Tabs (Email Login | New Worker) */}
            <div
              role="tablist"
              aria-label="Login methods"
              className="grid grid-cols-2 gap-1.5 p-1.5 bg-slate-100 rounded-2xl shadow-inner mb-6"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'login'}
                onClick={() => handleTabChange('login')}
                className={`min-h-[44px] px-3 text-sm font-semibold rounded-xl transition-all whitespace-nowrap truncate cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-800 ${
                  activeTab === 'login'
                    ? 'bg-white text-slate-900 shadow-[0_3px_10px_rgba(15,23,42,0.12)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.tabLogin}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'register'}
                onClick={() => handleTabChange('register')}
                className={`min-h-[44px] px-3 text-sm font-semibold rounded-xl transition-all whitespace-nowrap truncate cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-800 ${
                  activeTab === 'register'
                    ? 'bg-white text-slate-900 shadow-[0_3px_10px_rgba(15,23,42,0.12)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.tabRegister}
              </button>
            </div>

            {/* Error Alert */}
            {errorMsg && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-900"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-red-700" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Voice Notice */}
            {voiceNotice && (
              <div
                role="status"
                className="mb-5 flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900"
              >
                <MicOff className="w-4 h-4 mt-0.5 shrink-0 text-amber-700" aria-hidden="true" />
                <span>{voiceNotice}</span>
              </div>
            )}

            {/* Tab 1: Returning Worker Login (Email + Password) */}
            {activeTab === 'login' && (
              <form onSubmit={handleEmailLogin} className="space-y-5" noValidate>
                <div>
                  <label
                    htmlFor="login-email"
                    className="block text-sm font-semibold text-slate-900 mb-2"
                  >
                    {t.emailLabel}
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder={t.emailPlaceholder}
                    className="w-full min-h-[48px] px-4 text-base bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 shadow-inner focus:outline-none focus:ring-2 focus:ring-blue-800 focus:border-blue-800"
                  />
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="block text-sm font-semibold text-slate-900 mb-2"
                  >
                    {t.passwordLabel}
                  </label>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showLoginPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder={t.passwordPlaceholder}
                      className="w-full min-h-[48px] pl-4 pr-12 text-base bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 shadow-inner focus:outline-none focus:ring-2 focus:ring-blue-800 focus:border-blue-800"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword((prev) => !prev)}
                      aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-slate-500 hover:text-slate-800 rounded-lg cursor-pointer"
                    >
                      {showLoginPassword ? (
                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[50px] px-6 py-3 bg-blue-800 hover:bg-blue-900 disabled:opacity-70 text-white text-base font-semibold rounded-xl shadow-[0_4px_0_0_#1e3a8a] active:translate-y-[2px] active:shadow-[0_2px_0_0_#1e3a8a] inline-flex items-center justify-center gap-2 transition-all cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-900"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>{t.signingInBtn}</span>
                    </>
                  ) : (
                    <>
                      <LogIn className="w-4 h-4" aria-hidden="true" />
                      <span>{t.signInBtn}</span>
                    </>
                  )}
                </button>
              </form>
            )}

            {/* Tab 2: New Worker Registration (Email, Phone Number, Password + Profile) */}
            {activeTab === 'register' && (
              <form onSubmit={handleRegister} className="space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="reg-name"
                    className="block text-sm font-semibold text-slate-900 mb-1.5"
                  >
                    {t.fullNameLabel}
                  </label>
                  <div className="flex items-stretch gap-2">
                    <input
                      id="reg-name"
                      type="text"
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={t.fullNamePlaceholder}
                      className="w-full min-h-[48px] px-4 text-base bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 shadow-inner focus:outline-none focus:ring-2 focus:ring-blue-800 focus:border-blue-800"
                    />
                    <button
                      type="button"
                      onClick={() => triggerVoiceInput('name')}
                      title={t.voiceSpeakHint}
                      aria-label={t.voiceSpeakHint}
                      className={`min-w-[48px] min-h-[48px] px-3 inline-flex items-center justify-center rounded-xl border transition-all shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-800 ${
                        listeningField === 'name'
                          ? 'bg-blue-900 border-blue-900 text-white'
                          : 'bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100 shadow-[0_2px_0_0_#cbd5e1] active:translate-y-[1px] active:shadow-none'
                      }`}
                    >
                      <Mic className="w-5 h-5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="reg-email"
                    className="block text-sm font-semibold text-slate-900 mb-1.5"
                  >
                    {t.emailLabel}
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    autoComplete="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder={t.emailPlaceholder}
                    className="w-full min-h-[48px] px-4 text-base bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 shadow-inner focus:outline-none focus:ring-2 focus:ring-blue-800 focus:border-blue-800"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-phone"
                    className="block text-sm font-semibold text-slate-900 mb-1.5"
                  >
                    {t.mobileLabel}
                  </label>
                  <div className="flex items-stretch gap-2">
                    <div className="flex items-center px-3.5 bg-slate-100 border border-slate-300 rounded-xl text-sm font-mono font-semibold text-slate-700 shrink-0 shadow-inner">
                      +91
                    </div>
                    <input
                      id="reg-phone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      maxLength={10}
                      value={regPhone}
                      onChange={(e) =>
                        setRegPhone(e.target.value.replace(/\D/g, '').slice(0, 10))
                      }
                      placeholder={t.mobilePlaceholder}
                      className="w-full min-h-[48px] px-4 text-base font-mono tabular-nums bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 shadow-inner focus:outline-none focus:ring-2 focus:ring-blue-800 focus:border-blue-800"
                    />
                    <button
                      type="button"
                      onClick={() => triggerVoiceInput('phone')}
                      title={t.voiceSpeakHint}
                      aria-label={t.voiceSpeakHint}
                      className={`min-w-[48px] min-h-[48px] px-3 inline-flex items-center justify-center rounded-xl border transition-all shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-800 ${
                        listeningField === 'phone'
                          ? 'bg-blue-900 border-blue-900 text-white'
                          : 'bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100 shadow-[0_2px_0_0_#cbd5e1] active:translate-y-[1px] active:shadow-none'
                      }`}
                    >
                      <Mic className="w-5 h-5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="reg-password"
                    className="block text-sm font-semibold text-slate-900 mb-1.5"
                  >
                    {t.passwordLabel}
                  </label>
                  <div className="relative">
                    <input
                      id="reg-password"
                      type={showRegPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder={t.passwordPlaceholder}
                      className="w-full min-h-[48px] pl-4 pr-12 text-base bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 shadow-inner focus:outline-none focus:ring-2 focus:ring-blue-800 focus:border-blue-800"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPassword((prev) => !prev)}
                      aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-slate-500 hover:text-slate-800 rounded-lg cursor-pointer"
                    >
                      {showRegPassword ? (
                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="reg-skill"
                      className="block text-sm font-semibold text-slate-900 mb-1.5"
                    >
                      {t.skillLabel}
                    </label>
                    <select
                      id="reg-skill"
                      value={skill}
                      onChange={(e) => setSkill(e.target.value as ServiceCategory)}
                      className="w-full min-h-[48px] px-3.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 shadow-inner focus:outline-none focus:ring-2 focus:ring-blue-800 focus:border-blue-800"
                    >
                      {SERVICE_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {t.skills[cat]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="reg-ward"
                      className="block text-sm font-semibold text-slate-900 mb-1.5"
                    >
                      {t.wardLabel}
                    </label>
                    <input
                      id="reg-ward"
                      type="text"
                      value={ward}
                      onChange={(e) => setWard(e.target.value)}
                      placeholder={t.wardPlaceholder}
                      className="w-full min-h-[48px] px-4 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 shadow-inner focus:outline-none focus:ring-2 focus:ring-blue-800 focus:border-blue-800"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[50px] px-6 py-3 mt-1 bg-blue-800 hover:bg-blue-900 disabled:opacity-70 text-white text-base font-semibold rounded-xl shadow-[0_4px_0_0_#1e3a8a] active:translate-y-[2px] active:shadow-[0_2px_0_0_#1e3a8a] inline-flex items-center justify-center gap-2 transition-all cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-900"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>{t.creatingAccountBtn}</span>
                    </>
                  ) : (
                    <>
                      <span>{t.createAccountBtn}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </section>
      </div>
    </main>
  );
};
