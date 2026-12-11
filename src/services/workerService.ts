import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import type {
  JobRequest,
  ServiceCategory,
  WorkerProfile,
} from '../types/worker';

export interface RegisterWorkerInput {
  name: string;
  email: string;
  phone: string;
  password: string;
  skill: ServiceCategory;
  ward: string;
}

export async function registerWorkerAccount(
  input: RegisterWorkerInput
): Promise<WorkerProfile> {
  const cleanName = input.name.trim().slice(0, 100);
  const cleanEmail = input.email.trim().toLowerCase().slice(0, 150);
  const cleanPhone = input.phone.replace(/\D/g, '').slice(0, 10);
  const cleanWard = (input.ward.trim() || 'Local Cooperative Ward').slice(0, 120);

  const cred = await createUserWithEmailAndPassword(
    auth,
    cleanEmail,
    input.password
  );
  const uid = cred.user.uid;
  const workerCode = `SUT-2026-${cleanPhone.slice(-4)}`;
  const workerPath = `workers/${uid}`;

  const profilePayload = {
    uid,
    workerCode,
    name: cleanName,
    email: cleanEmail,
    phone: cleanPhone,
    skill: input.skill,
    ward: cleanWard,
    verified: true,
    onDuty: true,
    earningsToday: 0,
    completedJobs: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'workers', uid), profilePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, workerPath);
  }

  // Seed initial sample jobs for the newly registered worker
  await seedSampleJobsForWorker(uid, cleanWard);

  return {
    id: uid,
    workerCode,
    name: cleanName,
    email: cleanEmail,
    phone: cleanPhone,
    skill: input.skill,
    ward: cleanWard,
    verified: true,
    onDuty: true,
    earningsToday: 0,
    completedJobs: 0,
  };
}

export async function signInWorkerAccount(
  email: string,
  password: string
): Promise<void> {
  await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
}

export async function signOutWorkerAccount(): Promise<void> {
  await signOut(auth);
}

export async function fetchWorkerProfile(
  uid: string
): Promise<WorkerProfile | null> {
  const workerPath = `workers/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'workers', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      id: uid,
      workerCode: String(data.workerCode || `SUT-2026-${uid.slice(0, 4).toUpperCase()}`),
      name: String(data.name || ''),
      email: String(data.email || ''),
      phone: String(data.phone || ''),
      skill: (data.skill as ServiceCategory) || 'Electrical',
      ward: String(data.ward || 'Local Cooperative Ward'),
      verified: Boolean(data.verified),
      onDuty: Boolean(data.onDuty),
      earningsToday: Number(data.earningsToday || 0),
      completedJobs: Number(data.completedJobs || 0),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, workerPath);
  }
}

export async function updateWorkerDuty(
  uid: string,
  onDuty: boolean
): Promise<void> {
  const workerPath = `workers/${uid}`;
  try {
    await updateDoc(doc(db, 'workers', uid), {
      onDuty,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, workerPath);
  }
}

export async function fetchWorkerJobs(uid: string): Promise<JobRequest[]> {
  const jobsPath = `workers/${uid}/jobs`;
  try {
    const q = query(
      collection(db, 'workers', uid, 'jobs'),
      where('workerId', '==', uid),
      limit(25)
    );
    const snap = await getDocs(q);
    const items: (JobRequest & { createdMillis: number })[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data();
      const createdAt = data.createdAt as { toMillis?: () => number } | undefined;
      items.push({
        id: docSnap.id,
        title: String(data.title || ''),
        customerName: String(data.customerName || ''),
        area: String(data.area || ''),
        distanceKm: Number(data.distanceKm || 0),
        payoutInr: Number(data.payoutInr || 0),
        scheduledFor: String(data.scheduledFor || ''),
        startOtp: String(data.startOtp || '0000'),
        status: (data.status as JobRequest['status']) || 'pending',
        createdMillis: createdAt?.toMillis ? createdAt.toMillis() : 0,
      });
    });
    items.sort((a, b) => b.createdMillis - a.createdMillis);
    return items.map(({ createdMillis: _ignored, ...job }) => job);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, jobsPath);
  }
}

export async function seedSampleJobsForWorker(
  uid: string,
  ward: string
): Promise<JobRequest[]> {
  const jobsPath = `workers/${uid}/jobs`;
  const stamp = Date.now();
  const safeArea = (ward || 'Local Ward').slice(0, 120);

  const samples = [
    {
      id: `job-${stamp}-1`,
      title: 'Ceiling Fan Regulator & Switchboard Check',
      customerName: 'Anjali Kulkarni',
      area: safeArea,
      distanceKm: 1.2,
      payoutInr: 350,
      scheduledFor: 'Today · 11:30 AM',
      startOtp: '5120',
      status: 'pending' as const,
    },
    {
      id: `job-${stamp}-2`,
      title: 'Kitchen Tap Valve Replacement',
      customerName: 'Prakash Joshi',
      area: safeArea,
      distanceKm: 2.1,
      payoutInr: 450,
      scheduledFor: 'Today · 2:00 PM',
      startOtp: '8341',
      status: 'pending' as const,
    },
  ];

  try {
    const batch = writeBatch(db);
    for (const item of samples) {
      const jobRef = doc(db, 'workers', uid, 'jobs', item.id);
      batch.set(jobRef, {
        workerId: uid,
        title: item.title,
        customerName: item.customerName,
        area: item.area,
        distanceKm: item.distanceKm,
        payoutInr: item.payoutInr,
        scheduledFor: item.scheduledFor,
        startOtp: item.startOtp,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    return samples;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, jobsPath);
  }
}

export async function acceptOrDeclineJob(
  uid: string,
  jobId: string,
  nextStatus: 'accepted' | 'declined'
): Promise<void> {
  const jobPath = `workers/${uid}/jobs/${jobId}`;
  try {
    await updateDoc(doc(db, 'workers', uid, 'jobs', jobId), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, jobPath);
  }
}

export async function completeWorkerJob(
  uid: string,
  jobId: string,
  payoutInr: number
): Promise<void> {
  const jobPath = `workers/${uid}/jobs/${jobId}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'workers', uid, 'jobs', jobId), {
      status: 'completed',
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'workers', uid), {
      earningsToday: increment(payoutInr),
      completedJobs: increment(1),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, jobPath);
  }
}
