export type LanguageCode = 'en' | 'hi' | 'mr';

export type AuthTab = 'login' | 'register';

export type ServiceCategory =
  | 'Electrical'
  | 'Plumbing'
  | 'Carpentry'
  | 'Household Care'
  | 'Appliance Repair'
  | 'Rural & Agri Aid';

export interface WorkerProfile {
  id: string;
  workerCode: string;
  name: string;
  email: string;
  phone: string;
  skill: ServiceCategory;
  ward: string;
  verified: boolean;
  onDuty: boolean;
  earningsToday: number;
  completedJobs: number;
}

export interface JobRequest {
  id: string;
  title: string;
  customerName: string;
  area: string;
  distanceKm: number;
  payoutInr: number;
  scheduledFor: string;
  startOtp: string;
  status: 'pending' | 'accepted' | 'completed' | 'declined';
}
