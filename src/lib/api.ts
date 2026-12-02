// lib/api.ts - typed client for the Imbuto API (the backend repo)

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api/v1';

export type UserRole = 'FARMER' | 'INVESTOR' | 'FIELD_AGENT' | 'GOVERNMENT_OFFICIAL' | 'EXTENSION_OFFICER' | 'ADMIN';
// Requested roles start PENDING until an admin approves them
export type RoleStatus = 'ACTIVE' | 'PENDING' | 'REJECTED';
export type ApplicationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type ProjectStatus = 'PENDING' | 'APPROVED' | 'FUNDED' | 'COMPLETED' | 'FAILED' | 'REJECTED';
export type PledgeStatus = 'PLEDGED' | 'PAID' | 'REFUNDED' | 'CANCELLED';

export interface Profile {
  id: string;
  email: string | null;
  firstName: string;
  lastName: string;
  role: UserRole;
  roleStatus: RoleStatus;
  roleRequestedAt: string | null;
  isActive: boolean;
  phoneNumber: string;
  country: string;
  mobileMoneyAccount: string | null;
  emailVerified: boolean;
  location: string | null;
  bio: string | null;
  smsOptIn: boolean;
  farmerVerifiedAt: string | null;
  registeredById: string | null;
  consentRecordedAt: string | null;
  lastLogin: string | null;
  createdAt: string;
}

export interface PersonSummary {
  id: string;
  firstName: string;
  lastName: string;
  role?: UserRole;
}

export interface ApplicantDetails extends PersonSummary {
  phoneNumber: string;
  country: string;
  email: string | null;
  emailVerified: boolean;
  location: string | null;
  mobileMoneyAccount: string | null;
  farmerVerifiedAt: string | null;
  consentRecordedAt: string | null;
  registeredById: string | null;
}

export interface Application {
  id: string;
  farmerId: string;
  submittedById: string;
  documents: string[];
  farmSizeHectares: string | null;
  crops: string | null;
  status: ApplicationStatus;
  reviewNote: string | null;
  reviewedAt: string | null;
  createdAt: string;
  farmer?: ApplicantDetails;
  submittedBy?: PersonSummary;
  reviewedBy?: PersonSummary | null;
}

export interface ProjectTotals {
  paid: number;
  pledged: number;
  backers: number;
}

export interface Project {
  id: string;
  number: number;
  title: string;
  description: string;
  imageUrl: string | null;
  country: string;
  currency: string;
  fundingGoal: number;
  deadline: string;
  status: ProjectStatus;
  reviewNote: string | null;
  reviewedAt: string | null;
  releasedAt: string | null;
  createdAt: string;
  farmer: { id: string; firstName: string; location: string | null };
  totals: ProjectTotals;
}

export interface Pledge {
  id: string;
  projectId: string;
  investorId: string;
  amount: number;
  status: PledgeStatus;
  paymentReference: string | null;
  confirmedAt: string | null;
  refundReference: string | null;
  refundedAt: string | null;
  createdAt: string;
  project?: { id: string; number: number; title: string; status: ProjectStatus; country: string; currency: string; fundingGoal?: number; deadline?: string; imageUrl?: string | null };
  investor?: PersonSummary & { email: string | null; phoneNumber: string };
}

export interface ReviewProject {
  id: string;
  number: number;
  title: string;
  description: string;
  country: string;
  currency: string;
  fundingGoal: number;
  deadline: string;
  status: ProjectStatus;
  reviewNote: string | null;
  payoutReference: string | null;
  createdAt: string;
  farmer: ApplicantDetails;
  pledges: Pledge[];
}

export interface AgentFarmer extends Profile {
  latestApplication: { id: string; status: ApplicationStatus; createdAt: string } | null;
  projects: { id: string; number: number; title: string; status: ProjectStatus }[];
}

export interface AuditEvent {
  seq: number;
  createdAt: string;
  actorId: string | null;
  actorRole: string | null;
  action: string;
  entityType: string;
  entityId: string;
  data: Record<string, unknown>;
  prevHash: string;
  hash: string;
}

export interface Verification {
  chain: { valid: boolean; events: number; headSeq: number; headHash: string; brokenAtSeq: number | null };
  anchoring: { enabled: boolean; canPublish: boolean; chainId: number | null; contractAddress: string | null };
  anchors: { seq: number; hash: string; txHash: string | null; createdAt: string; matchesLog: boolean; onChain: boolean | null }[];
}

export interface CountryStats {
  country: string;
  verifiedFarmers: number;
  openProjects: number;
  fundedProjects: number;
}

export interface Stats {
  verifiedFarmers: number;
  openProjects: number;
  fundedProjects: number;
  activeCountries: number;
  byCountry: CountryStats[];
  paidByCurrency: { currency: string; amount: number }[];
  // Countries where new projects are being taken
  openCountries: string[];
}

export interface CountryLaunch {
  country: string;
  currency: string;
  isOpen: boolean;
  updatedAt: string | null;
  farmers: number;
  pendingProjects: number;
  liveProjects: number;
}

export interface RegisterInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  country: string;
  role: 'FARMER' | 'INVESTOR' | 'FIELD_AGENT' | 'EXTENSION_OFFICER' | 'GOVERNMENT_OFFICIAL';
  mobileMoneyAccount?: string;
  location?: string;
  bio?: string;
}

export interface UserFilter {
  q?: string;
  role?: UserRole;
  roleStatus?: RoleStatus;
  country?: string;
  active?: 'true' | 'false';
}

export interface AdminOverview {
  users: {
    total: number;
    pendingRoleRequests: number;
    deactivated: number;
    byRole: { role: UserRole; roleStatus: RoleStatus; isActive: boolean; count: number }[];
    byCountry: { country: string; count: number }[];
    signupsByWeek: { week: string; count: number }[];
  };
  applications: { status: ApplicationStatus; count: number }[];
  projects: { status: ProjectStatus; count: number }[];
  pledges: { status: PledgeStatus; count: number }[];
  paidByCurrency: { currency: string; amount: number }[];
}

export interface FarmerInput {
  firstName: string;
  lastName: string;
  country: string;
  phoneNumber: string;
  mobileMoneyAccount?: string;
  location?: string;
  consentConfirmed: boolean;
}

export interface ApplicationInput {
  farmerId?: string;
  documents: string[];
  farmSizeHectares?: number;
  crops?: string;
}

export interface ProjectInput {
  farmerId?: string;
  title: string;
  description: string;
  fundingGoal: number;
  durationDays: number;
  imageUrl?: string;
}

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

async function request<T>(path: string, options: { method?: string; body?: unknown; token?: string | null } = {}) {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: options.method ?? 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch {
    throw new ApiError('Cannot reach Imbuto right now. Check your connection and try again.', 0);
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    // Nest returns validation errors as an array of messages
    const message = Array.isArray(data.message) ? data.message.join('. ') : data.message;
    throw new ApiError(message || response.statusText, response.status);
  }
  return data as T;
}

const qs = (params: Record<string, string | undefined>) => {
  const entries = Object.entries(params).filter(([, v]) => v !== undefined) as [string, string][];
  return entries.length ? `?${new URLSearchParams(entries)}` : '';
};

export const api = {
  // accounts
  register: (input: RegisterInput) => request<{ message: string }>('/auth/register', { method: 'POST', body: input }),
  login: (email: string, password: string) =>
    request<{ access_token: string; user: Profile }>('/auth/login', { method: 'POST', body: { email, password } }),
  verifyEmail: (token: string) => request<{ message: string }>('/auth/verify-email', { method: 'POST', body: { token } }),
  changePassword: (token: string, currentPassword: string, newPassword: string) =>
    request<{ message: string }>('/auth/change-password', { method: 'POST', token, body: { currentPassword, newPassword } }),
  me: (token: string) => request<Profile>('/users/me', { token }),
  updateMe: (token: string, update: Partial<Profile>) => request<Profile>('/users/me', { method: 'PATCH', token, body: update }),
  listUsers: (token: string, filter: UserFilter = {}) => request<Profile[]>(`/users${qs({ ...filter })}`, { token }),
  approveRoleRequest: (token: string, userId: string) =>
    request<Profile>(`/users/${userId}/role-request/approve`, { method: 'POST', token }),
  rejectRoleRequest: (token: string, userId: string) =>
    request<Profile>(`/users/${userId}/role-request/reject`, { method: 'POST', token }),
  setActive: (token: string, userId: string, isActive: boolean) =>
    request<Profile>(`/users/${userId}/active`, { method: 'PATCH', token, body: { isActive } }),
  adminOverview: (token: string) => request<AdminOverview>('/admin/overview', { token }),
  adminCountries: (token: string) => request<CountryLaunch[]>('/admin/countries', { token }),
  setCountriesOpen: (token: string, countries: string[], isOpen: boolean) =>
    request<CountryLaunch[]>('/admin/countries', { method: 'PATCH', token, body: { countries, isOpen } }),
  setRole: (token: string, userId: string, role: UserRole) =>
    request<Profile>(`/users/${userId}/role`, { method: 'PATCH', token, body: { role } }),

  // community agents
  registerFarmer: (token: string, input: FarmerInput) => request<Profile>('/agents/farmers', { method: 'POST', token, body: input }),
  myFarmers: (token: string) => request<AgentFarmer[]>('/agents/farmers', { token }),

  // farmer verification
  submitApplication: (token: string, input: ApplicationInput) =>
    request<Application>('/applications', { method: 'POST', token, body: input }),
  myApplications: (token: string, farmerId?: string) => request<Application[]>(`/applications/mine${qs({ farmerId })}`, { token }),
  applications: (token: string, status?: ApplicationStatus) => request<Application[]>(`/applications${qs({ status })}`, { token }),
  approveApplication: (token: string, id: string, note?: string) =>
    request<Application>(`/applications/${id}/approve`, { method: 'POST', token, body: { note } }),
  rejectApplication: (token: string, id: string, note: string) =>
    request<Application>(`/applications/${id}/reject`, { method: 'POST', token, body: { note } }),

  // projects
  stats: () => request<Stats>('/stats'),
  projects: (params: { status?: ProjectStatus; farmerId?: string; country?: string } = {}, token?: string | null) =>
    request<Project[]>(`/projects${qs(params)}`, { token }),
  project: (id: string, token?: string | null) => request<Project>(`/projects/${id}`, { token }),
  reviewProject: (token: string, id: string) => request<ReviewProject>(`/projects/${id}/review`, { token }),
  createProject: (token: string, input: ProjectInput) => request<Project>('/projects', { method: 'POST', token, body: input }),
  approveProject: (token: string, id: string, note?: string) =>
    request<Project>(`/projects/${id}/approve`, { method: 'POST', token, body: { note } }),
  rejectProject: (token: string, id: string, note: string) =>
    request<Project>(`/projects/${id}/reject`, { method: 'POST', token, body: { note } }),
  releaseProject: (token: string, id: string, reference: string) =>
    request<Project>(`/projects/${id}/release`, { method: 'POST', token, body: { reference } }),
  closeProject: (token: string, id: string) => request<Project>(`/projects/${id}/close`, { method: 'POST', token }),

  // pledges
  pledge: (token: string, projectId: string, amount: number) =>
    request<Pledge>(`/projects/${projectId}/pledges`, { method: 'POST', token, body: { amount } }),
  myPledges: (token: string) => request<Pledge[]>('/pledges/mine', { token }),
  pledges: (token: string, params: { status?: PledgeStatus; projectId?: string } = {}) =>
    request<Pledge[]>(`/pledges${qs(params)}`, { token }),
  confirmPledge: (token: string, id: string, reference: string) =>
    request<Pledge>(`/pledges/${id}/confirm`, { method: 'POST', token, body: { reference } }),
  cancelPledge: (token: string, id: string) => request<Pledge>(`/pledges/${id}/cancel`, { method: 'POST', token }),
  refundPledge: (token: string, id: string, reference: string) =>
    request<Pledge>(`/pledges/${id}/refund`, { method: 'POST', token, body: { reference } }),

  // audit
  auditEvents: (params: { entityType?: string; entityId?: string; limit?: string } = {}) =>
    request<AuditEvent[]>(`/audit/events${qs(params)}`),
  verify: () => request<Verification>('/audit/verify'),
  anchorNow: (token: string) => request<unknown>('/audit/anchor', { method: 'POST', token }),
};
