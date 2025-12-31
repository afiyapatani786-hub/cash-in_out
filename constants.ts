
export const APP_NAME = "CASH IN-OUT";

export const DEFAULT_CATEGORIES = {
  income: ['Salary', 'Business', 'Freelance', 'Investment', 'Rent Income', 'Other'],
  expense: ['Food', 'Travel', 'Rent', 'Groceries', 'Shopping', 'Medical', 'Entertainment', 'Education', 'Bills', 'Recharge', 'EMI']
};

export const COLORS = {
  primary: '#2563EB', // Royal Blue
  darkBg: '#0F172A', // Slate 900
  darkSurface: '#1E293B', // Slate 800
  lightBg: '#F8FAFC', // Slate 50
  lightSurface: '#FFFFFF',
  income: '#10B981', // Emerald 500
  expense: '#F43F5E', // Rose 500
  textLight: '#334155', // Slate 700
  textDark: '#F8FAFC',
  chart: {
    blue: '#3B82F6',
    purple: '#8B5CF6',
    orange: '#F59E0B',
    teal: '#14B8A6',
    pink: '#EC4899',
    indigo: '#6366F1'
  }
};

export const formatCurrency = (amount: number, hide?: boolean) => {
  if (hide) return '₹ ••••••';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
};

export const MOCK_TRANSACTIONS = [];
