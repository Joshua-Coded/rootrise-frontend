import type { ApplicationStatus, PledgeStatus, ProjectStatus, UserRole } from "./api";

// lib/format.ts - display helpers shared by every page

// Amounts are whole units of the project's local currency, shown with its ISO code: "KES 250,000"
export const money = (amount: number, currency: string) => `${currency} ${amount.toLocaleString('en-US')}`;

export const compactMoney = (amount: number, currency: string) =>
  `${currency} ${amount.toLocaleString('en-US', { notation: amount >= 100_000 ? 'compact' : 'standard', maximumFractionDigits: 1 })}`;

export const timeAgo = (iso: string) => {
  const seconds = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  const units: [number, Intl.RelativeTimeFormatUnit][] = [[60, 'second'], [60, 'minute'], [24, 'hour'], [30, 'day'], [12, 'month'], [Infinity, 'year']];
  let value = seconds;
  for (const [size, unit] of units) {
    if (value < size) return new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(-value, unit);
    value = Math.floor(value / size);
  }
  return '';
};

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export const daysLeft = (iso: string) => Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000));

export const isPast = (iso: string) => new Date(iso).getTime() <= Date.now();

export const progressPercent = (paid: number, goal: number) => (goal === 0 ? 0 : Math.min(100, (paid / goal) * 100));

export const shortHash = (hash: string) => `${hash.slice(0, 8)}…${hash.slice(-6)}`;

type Tone = { label: string; color: string };

export const PROJECT_STATUS: Record<ProjectStatus, Tone> = {
  PENDING: { label: 'In review', color: 'yellow' },
  APPROVED: { label: 'Open for pledges', color: 'green' },
  FUNDED: { label: 'Fully funded', color: 'teal' },
  COMPLETED: { label: 'Funds delivered', color: 'purple' },
  FAILED: { label: 'Closed, refunding', color: 'red' },
  REJECTED: { label: 'Not approved', color: 'gray' },
};

export const APPLICATION_STATUS: Record<ApplicationStatus, Tone> = {
  PENDING: { label: 'Awaiting review', color: 'yellow' },
  APPROVED: { label: 'Verified', color: 'green' },
  REJECTED: { label: 'Not approved', color: 'red' },
};

export const PLEDGE_STATUS: Record<PledgeStatus, Tone> = {
  PLEDGED: { label: 'Awaiting payment', color: 'yellow' },
  PAID: { label: 'Paid', color: 'green' },
  REFUNDED: { label: 'Refunded', color: 'purple' },
  CANCELLED: { label: 'Cancelled', color: 'gray' },
};

export const ROLE_LABEL: Record<UserRole, string> = {
  FARMER: 'Farmer',
  INVESTOR: 'Investor',
  FIELD_AGENT: 'Community agent',
  GOVERNMENT_OFFICIAL: 'Ministry official',
  EXTENSION_OFFICER: 'Extension officer',
  ADMIN: 'Administrator',
};

// Plain-language names for audit log actions
export const ACTION_LABEL: Record<string, string> = {
  USER_REGISTERED: 'Account created',
  FARMER_REGISTERED_BY_AGENT: 'Farmer registered by a community agent',
  ROLE_CHANGED: 'Role changed',
  ROLE_REQUEST_APPROVED: 'Role request approved',
  ROLE_REQUEST_REJECTED: 'Role request declined',
  ACCOUNT_DEACTIVATED: 'Account deactivated',
  ACCOUNT_REACTIVATED: 'Account reactivated',
  APPLICATION_SUBMITTED: 'Verification requested',
  APPLICATION_APPROVED: 'Farmer verified',
  APPLICATION_REJECTED: 'Verification declined',
  PROJECT_SUBMITTED: 'Project submitted',
  PROJECT_APPROVED: 'Project approved',
  PROJECT_REJECTED: 'Project not approved',
  PROJECT_FUNDED: 'Goal reached',
  FUNDS_RELEASED: 'Funds delivered to farmer',
  PROJECT_FAILED: 'Closed without reaching goal',
  PLEDGES_LAPSED: 'Unpaid pledges lapsed',
  PLEDGE_CREATED: 'Pledge made',
  PAYMENT_CONFIRMED: 'Payment confirmed',
  PLEDGE_CANCELLED: 'Pledge cancelled',
  PLEDGE_REFUNDED: 'Pledge refunded',
};

export const roleHome = (role: UserRole) =>
  role === 'ADMIN' || role === 'GOVERNMENT_OFFICIAL' || role === 'EXTENSION_OFFICER' ? '/admin' : role === 'FIELD_AGENT' ? '/agent' : '/dashboard';
