import type { LanguageCode, ServiceCategory } from '../types/worker';

export interface TranslationBundle {
  brandName: string;
  navOverview: string;
  navOfflineHelp: string;
  headerOfflineBtn: string;
  headerSignOut: string;

  heroTitle: string;
  heroSubtitle: string;

  loginHeading: string;
  loginSubheading: string;
  lowDataLabel: string;
  lowDataActive: string;
  tabLogin: string;
  tabRegister: string;

  emailLabel: string;
  emailPlaceholder: string;
  passwordLabel: string;
  passwordPlaceholder: string;
  signInBtn: string;
  signingInBtn: string;

  fullNameLabel: string;
  fullNamePlaceholder: string;
  mobileLabel: string;
  mobilePlaceholder: string;
  voiceSpeakHint: string;
  voiceListening: string;
  voiceUnsupported: string;
  skillLabel: string;
  wardLabel: string;
  wardPlaceholder: string;
  createAccountBtn: string;
  creatingAccountBtn: string;

  errInvalidName: string;
  errInvalidEmail: string;
  errInvalidPhone: string;
  errInvalidPassword: string;
  errAuthInvalidCredentials: string;
  errAuthEmailInUse: string;
  errAuthOperationNotAllowed: string;
  errAuthGeneric: string;
  loadingAccount: string;

  homeWelcome: string;
  homeVerified: string;
  dutyOnLabel: string;
  dutyOffLabel: string;
  dutySwitchToOn: string;
  statEarnings: string;
  statCompleted: string;
  statShare: string;
  statShareSub: string;
  jobsHeading: string;
  jobsSubheading: string;
  jobsEmpty: string;
  jobsOffDutyNotice: string;
  acceptJob: string;
  declineJob: string;
  enterStartOtp: string;
  markComplete: string;
  jobAcceptedLabel: string;
  jobCompletedLabel: string;
  resetDemoJobs: string;

  ussdTitle: string;
  ussdDesc: string;
  ussdCodeLabel: string;
  ussdSmsLabel: string;
  ussdClose: string;

  skills: Record<ServiceCategory, string>;
}

export const TRANSLATIONS: Record<LanguageCode, TranslationBundle> = {
  en: {
    brandName: 'Sutradhar',
    navOverview: 'Cooperative',
    navOfflineHelp: 'Offline SMS',
    headerOfflineBtn: 'Offline Help',
    headerSignOut: 'Sign Out',

    heroTitle: 'Fair work, direct pay, and verified dignity.',
    heroSubtitle: 'Cooperative gig platform.',

    loginHeading: 'Worker Sign In',
    loginSubheading: 'Sign in with your email and password, or register a new worker account.',
    lowDataLabel: 'Low-Data Mode',
    lowDataActive: 'Low-Data On',
    tabLogin: 'Email Login',
    tabRegister: 'New Worker',

    emailLabel: 'Email Address',
    emailPlaceholder: 'worker@example.com',
    passwordLabel: 'Password',
    passwordPlaceholder: 'At least 6 characters',
    signInBtn: 'Sign In',
    signingInBtn: 'Signing in...',

    fullNameLabel: 'Full Name',
    fullNamePlaceholder: 'Enter your full name',
    mobileLabel: '10-Digit Mobile Number',
    mobilePlaceholder: '98765 43210',
    voiceSpeakHint: 'Voice input',
    voiceListening: 'Listening...',
    voiceUnsupported: 'Voice input is not supported in this browser. Please type your entry.',
    skillLabel: 'Primary Service Skill',
    wardLabel: 'Area / Ward',
    wardPlaceholder: 'e.g. Kothrud Ward 4, Pune',
    createAccountBtn: 'Register & Save Account',
    creatingAccountBtn: 'Creating account...',

    errInvalidName: 'Please enter your full name (at least 2 characters).',
    errInvalidEmail: 'Please enter a valid email address.',
    errInvalidPhone: 'Please enter a valid 10-digit Indian mobile number.',
    errInvalidPassword: 'Password must be at least 6 characters.',
    errAuthInvalidCredentials: 'Incorrect email or password. Please check and try again.',
    errAuthEmailInUse: 'An account with this email already exists. Please sign in instead.',
    errAuthOperationNotAllowed:
      'Email/Password sign-in is not enabled in Firebase Console yet. Enable it under Authentication -> Sign-in method.',
    errAuthGeneric: 'Unable to complete authentication. Please try again.',
    loadingAccount: 'Loading your worker profile...',

    homeWelcome: 'Namaste,',
    homeVerified: 'Verified Cooperative Member',
    dutyOnLabel: 'Available for Nearby Jobs',
    dutyOffLabel: 'Currently Off Duty',
    dutySwitchToOn: 'Go On Duty',
    statEarnings: "Today's Earnings",
    statCompleted: 'Jobs Completed',
    statShare: 'Cooperative Share',
    statShareSub: 'Direct UPI',
    jobsHeading: 'Nearby Service Requests',
    jobsSubheading: 'Verified customer bookings with OTP start confirmation.',
    jobsEmpty: 'No pending requests right now.',
    jobsOffDutyNotice: 'You are currently Off Duty. Switch to On Duty above to accept nearby service requests.',
    acceptJob: 'Accept Job',
    declineJob: 'Decline',
    enterStartOtp: 'Customer Start OTP',
    markComplete: 'Complete Job',
    jobAcceptedLabel: 'Accepted · Verify start OTP at doorstep',
    jobCompletedLabel: 'Completed · Paid via UPI',
    resetDemoJobs: 'Load New Sample Requests',

    ussdTitle: 'Offline SMS & USSD Fallback',
    ussdDesc:
      'In areas with weak mobile data, workers can toggle duty status, accept nearby jobs, and confirm OTPs without internet.',
    ussdCodeLabel: 'Dial USSD Menu',
    ussdSmsLabel: 'SMS Duty Toggle',
    ussdClose: 'Close',

    skills: {
      Electrical: 'Electrical Work',
      Plumbing: 'Plumbing & Water',
      Carpentry: 'Carpentry & Repairs',
      'Household Care': 'Household & Elder Care',
      'Appliance Repair': 'Appliance Repair',
      'Rural & Agri Aid': 'Rural & Agri Support',
    },
  },

  hi: {
    brandName: 'सूत्रधार',
    navOverview: 'सहकारी मंच',
    navOfflineHelp: 'ऑफलाइन SMS',
    headerOfflineBtn: 'ऑफलाइन सहायता',
    headerSignOut: 'लॉग आउट',

    heroTitle: 'सही काम, सीधा भुगतान और प्रमाणित सम्मान।',
    heroSubtitle: 'सहकारी गिग प्लेटफॉर्म।',

    loginHeading: 'श्रमिक लॉग इन',
    loginSubheading: 'अपने ईमेल और पासवर्ड से लॉग इन करें या नया श्रमिक खाता बनाएं।',
    lowDataLabel: 'लो-डेटा मोड',
    lowDataActive: 'लो-डेटा चालू',
    tabLogin: 'ईमेल लॉग इन',
    tabRegister: 'नया पंजीकरण',

    emailLabel: 'ईमेल पता',
    emailPlaceholder: 'worker@example.com',
    passwordLabel: 'पासवर्ड',
    passwordPlaceholder: 'कम से कम 6 अक्षर',
    signInBtn: 'लॉग इन करें',
    signingInBtn: 'लॉग इन हो रहा है...',

    fullNameLabel: 'पूरा नाम',
    fullNamePlaceholder: 'अपना पूरा नाम लिखें',
    mobileLabel: '10 अंकों का मोबाइल नंबर',
    mobilePlaceholder: '98765 43210',
    voiceSpeakHint: 'बोलकर भरें',
    voiceListening: 'सुन रहे हैं...',
    voiceUnsupported: 'इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है। कृपया टाइप करें।',
    skillLabel: 'मुख्य कार्य कौशल',
    wardLabel: 'क्षेत्र / वार्ड',
    wardPlaceholder: 'उदा. कोथरूड वार्ड 4, पुणे',
    createAccountBtn: 'पंजीकरण करें और सहेजें',
    creatingAccountBtn: 'खाता बन रहा है...',

    errInvalidName: 'कृपया अपना पूरा नाम लिखें।',
    errInvalidEmail: 'कृपया सही ईमेल पता दर्ज करें।',
    errInvalidPhone: 'कृपया सही 10 अंकों का मोबाइल नंबर दर्ज करें।',
    errInvalidPassword: 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।',
    errAuthInvalidCredentials: 'ईमेल या पासवर्ड गलत है। कृपया जांचकर दोबारा प्रयास करें।',
    errAuthEmailInUse: 'इस ईमेल से पहले ही खाता मौजूद है। कृपया ईमेल लॉग इन का उपयोग करें।',
    errAuthOperationNotAllowed:
      'Firebase Console में Email/Password साइन-इन अभी चालू नहीं है। कृपया Authentication -> Sign-in method में इसे चालू करें।',
    errAuthGeneric: 'प्रमाणीकरण पूरा नहीं हो सका। कृपया पुनः प्रयास करें।',
    loadingAccount: 'आपकी श्रमिक प्रोफ़ाइल लोड हो रही है...',

    homeWelcome: 'नमस्ते,',
    homeVerified: 'प्रमाणित सहकारी सदस्य',
    dutyOnLabel: 'नजदीकी काम के लिए उपलब्ध',
    dutyOffLabel: 'अभी ड्यूटी बंद है',
    dutySwitchToOn: 'ड्यूटी चालू करें',
    statEarnings: 'आज की कमाई',
    statCompleted: 'पूर्ण कार्य',
    statShare: 'सहकारी हिस्सा',
    statShareSub: 'सीधा UPI',
    jobsHeading: 'नजदीकी सेवा अनुरोध',
    jobsSubheading: 'OTP सत्यापन के साथ प्रमाणित ग्राहक बुकिंग।',
    jobsEmpty: 'अभी कोई नया अनुरोध नहीं है।',
    jobsOffDutyNotice: 'आपकी ड्यूटी अभी बंद है। नए काम स्वीकार करने के लिए ऊपर ड्यूटी चालू करें।',
    acceptJob: 'काम स्वीकार करें',
    declineJob: 'अस्वीकार करें',
    enterStartOtp: 'ग्राहक स्टार्ट OTP',
    markComplete: 'काम पूरा करें',
    jobAcceptedLabel: 'स्वीकृत · ग्राहक के घर OTP सत्यापित करें',
    jobCompletedLabel: 'पूर्ण · UPI द्वारा भुगतान',
    resetDemoJobs: 'नए उदाहरण अनुरोध लोड करें',

    ussdTitle: 'ऑफलाइन SMS और USSD सहायता',
    ussdDesc:
      'कमज़ोर नेटवर्क वाले क्षेत्रों में श्रमिक बिना इंटरनेट के ड्यूटी स्टेटस बदल सकते हैं और काम स्वीकार कर सकते हैं।',
    ussdCodeLabel: 'USSD मेनू डायल करें',
    ussdSmsLabel: 'SMS ड्यूटी संदेश',
    ussdClose: 'बंद करें',

    skills: {
      Electrical: 'इलेक्ट्रिकल काम',
      Plumbing: 'प्लंबिंग और पानी',
      Carpentry: 'बढ़ई और मरम्मत',
      'Household Care': 'घरेलू एवं बुजुर्ग देखभाल',
      'Appliance Repair': 'उपकरण मरम्मत',
      'Rural & Agri Aid': 'ग्रामीण एवं कृषि सहायता',
    },
  },

  mr: {
    brandName: 'सूत्रधार',
    navOverview: 'सहकारी मंच',
    navOfflineHelp: 'ऑफलाइन SMS',
    headerOfflineBtn: 'ऑफलाइन मदत',
    headerSignOut: 'बाहेर पडा',

    heroTitle: 'योग्य काम, थेट मोबदला आणि प्रमाणित सन्मान.',
    heroSubtitle: 'सहकारी गिग प्लॅटफॉर्म.',

    loginHeading: 'कामगार लॉग इन',
    loginSubheading: 'तुमच्या ईमेल आणि पासवर्डने लॉग इन करा किंवा नवीन कामगार खाते तयार करा.',
    lowDataLabel: 'लो-डेटा मोड',
    lowDataActive: 'लो-डेटा सुरू',
    tabLogin: 'ईमेल लॉग इन',
    tabRegister: 'नवीन कामगार',

    emailLabel: 'ईमेल पत्ता',
    emailPlaceholder: 'worker@example.com',
    passwordLabel: 'पासवर्ड',
    passwordPlaceholder: 'किमान 6 अक्षरे',
    signInBtn: 'लॉग इन करा',
    signingInBtn: 'लॉग इन होत आहे...',

    fullNameLabel: 'पूर्ण नाव',
    fullNamePlaceholder: 'तुमचे पूर्ण नाव लिहा',
    mobileLabel: '10 अंकी मोबाईल नंबर',
    mobilePlaceholder: '98765 43210',
    voiceSpeakHint: 'बोलून भरा',
    voiceListening: 'ऐकत आहे...',
    voiceUnsupported: 'या ब्राउझरमध्ये व्हॉईस इनपुट उपलब्ध नाही. कृपया टाइप करा.',
    skillLabel: 'मुख्य कामाचे कौशल्य',
    wardLabel: 'परिसर / प्रभाग',
    wardPlaceholder: 'उदा. कोथरूड प्रभाग 4, पुणे',
    createAccountBtn: 'नोंदणी करा व जतन करा',
    creatingAccountBtn: 'खाते तयार होत आहे...',

    errInvalidName: 'कृपया तुमचे पूर्ण नाव टाका.',
    errInvalidEmail: 'कृपया वैध ईमेल पत्ता टाका.',
    errInvalidPhone: 'कृपया वैध 10 अंकी मोबाईल नंबर टाका.',
    errInvalidPassword: 'पासवर्ड किमान 6 अक्षरांचा असावा.',
    errAuthInvalidCredentials: 'ईमेल किंवा पासवर्ड चुकीचा आहे. कृपया तपासून पुन्हा प्रयत्न करा.',
    errAuthEmailInUse: 'या ईमेलवर आधीच खाते आहे. कृपया ईमेल लॉग इन वापरा.',
    errAuthOperationNotAllowed:
      'Firebase Console मध्ये Email/Password साइन-इन अद्याप सुरू केलेले नाही. कृपया Authentication -> Sign-in method मध्ये ते सुरू करा.',
    errAuthGeneric: 'प्रमाणीकरण पूर्ण होऊ शकले नाही. कृपया पुन्हा प्रयत्न करा.',
    loadingAccount: 'तुमचे कामगार खाते लोड होत आहे...',

    homeWelcome: 'नमस्कार,',
    homeVerified: 'प्रमाणित सहकारी सदस्य',
    dutyOnLabel: 'जवळच्या कामासाठी उपलब्ध',
    dutyOffLabel: 'सध्या ड्युटी बंद आहे',
    dutySwitchToOn: 'ड्युटी सुरू करा',
    statEarnings: 'आजची कमाई',
    statCompleted: 'पूर्ण कामे',
    statShare: 'सहकारी वाटा',
    statShareSub: 'थेट UPI',
    jobsHeading: 'जवळच्या सेवा विनंत्या',
    jobsSubheading: 'OTP पडताळणीसह प्रमाणित ग्राहक बुकिंग.',
    jobsEmpty: 'सध्या नवीन विनंत्या नाहीत.',
    jobsOffDutyNotice: 'तुमची ड्युटी सध्या बंद आहे. जवळची कामे स्वीकारण्यासाठी वर ड्युटी सुरू करा.',
    acceptJob: 'काम स्वीकारा',
    declineJob: 'नाकारा',
    enterStartOtp: 'ग्राहक स्टार्ट OTP',
    markComplete: 'काम पूर्ण करा',
    jobAcceptedLabel: 'स्वीकारले · ग्राहकाच्या घरी OTP तपासा',
    jobCompletedLabel: 'पूर्ण झाले · UPI द्वारे मोबदला',
    resetDemoJobs: 'नवीन नमुना विनंत्या आणा',

    ussdTitle: 'ऑफलाइन SMS आणि USSD मदत',
    ussdDesc:
      'नेटवर्क कमकुवत असलेल्या भागात कामगार इंटरनेटशिवाय ड्युटी सुरू/बंद करू शकतात आणि काम स्वीकारू शकतात.',
    ussdCodeLabel: 'USSD मेनू डायल करा',
    ussdSmsLabel: 'SMS ड्युटी संदेश',
    ussdClose: 'बंद करा',

    skills: {
      Electrical: 'इलेक्ट्रिकल काम',
      Plumbing: 'प्लंबिंग व पाणी',
      Carpentry: 'सुतारकाम व दुरुस्ती',
      'Household Care': 'घरगुती व ज्येष्ठ सेवा',
      'Appliance Repair': 'उपकरण दुरुस्ती',
      'Rural & Agri Aid': 'ग्रामीण व कृषी मदत',
    },
  },
};
