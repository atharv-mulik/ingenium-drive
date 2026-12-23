export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function statusBadgeClass(status: string): string {
  switch (status.toUpperCase()) {
    case 'IN_STOCK':
    case 'CONFIRMED':
    case 'ACCEPTED':
    case 'MOCK_PAID':
    case 'DELIVERED':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'LOW_STOCK':
    case 'UNDER_REVIEW':
    case 'IN_PROGRESS':
    case 'PENDING':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'QUOTATION_SENT':
    case 'SENT':
    case 'NEW':
    case 'OPEN':
      return 'bg-sky-50 text-sky-700 border-sky-200';
    case 'REJECTED':
    case 'CANCELLED':
    case 'CLOSED':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    default:
      return 'bg-steel-100 text-steel-700 border-steel-200';
  }
}

export function prettyStatus(status: string): string {
  return status.replace(/_/g, ' ');
}

export const COMPANY_INFO = {
  name: 'Ingenium Drives',
  phone: '+91 77700 48249',
  salesEmail: 'sales@ingeniumdrives.in',
  supportEmail: 'support@ingeniumdrives.in',
  purchaseEmail: 'purchase@ingeniumdrives.in',
  address:
    'PAP / J / 10/02, opposite Sharp auto, J-Block, MIDC, Bhosari, Pune, Pimpri-Chinchwad, Maharashtra 411026, India',
};
