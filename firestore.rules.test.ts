// Security rules verification cases matching security_spec.md Dirty Dozen payloads
// Run against Firebase Emulator Suite (@firebase/rules-unit-testing) when testing locally.

export const DIRTY_DOZEN_CASES = [
  { name: 'Unauthenticated worker read', path: '/workers/workerA', operation: 'get', expected: 'PERMISSION_DENIED' },
  { name: 'Cross-user PII read', path: '/workers/workerA', actor: 'workerB', operation: 'get', expected: 'PERMISSION_DENIED' },
  { name: 'Collection-wide worker list scrape', path: '/workers', actor: 'workerA', operation: 'list', expected: 'PERMISSION_DENIED' },
  { name: 'Identity spoofing on create', path: '/workers/workerA', actor: 'workerA', payload: { uid: 'workerB' }, expected: 'PERMISSION_DENIED' },
  { name: 'Shadow field isAdmin injection', path: '/workers/workerA', actor: 'workerA', payload: { isAdmin: true }, expected: 'PERMISSION_DENIED' },
  { name: 'Invalid phone length/regex', path: '/workers/workerA', actor: 'workerA', payload: { phone: '12345' }, expected: 'PERMISSION_DENIED' },
  { name: 'Spoofed client timestamp', path: '/workers/workerA', actor: 'workerA', payload: { createdAt: '2020-01-01T00:00:00Z' }, expected: 'PERMISSION_DENIED' },
  { name: 'Mutating immutable email/uid', path: '/workers/workerA', actor: 'workerA', payload: { email: 'other@example.com' }, expected: 'PERMISSION_DENIED' },
  { name: 'Negative earningsToday write', path: '/workers/workerA', actor: 'workerA', payload: { earningsToday: -500 }, expected: 'PERMISSION_DENIED' },
  { name: 'Path ID poisoning on job create', path: '/workers/workerA/jobs/bad..id', actor: 'workerA', expected: 'PERMISSION_DENIED' },
  { name: 'Terminal state rollback on completed job', path: '/workers/workerA/jobs/job1', actor: 'workerA', payload: { status: 'pending' }, expected: 'PERMISSION_DENIED' },
  { name: 'Cross-tenant job subcollection access', path: '/workers/workerA/jobs/job1', actor: 'workerB', operation: 'get', expected: 'PERMISSION_DENIED' },
] as const;
