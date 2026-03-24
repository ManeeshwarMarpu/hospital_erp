// Format currency
export const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount || 0);

// Format date
export const formatDate = (date) =>
  date ? new Date(date).toLocaleDateString('en-US', { year:'numeric', month:'short', day:'2-digit' }) : '—';

// Get status badge class
export const getStatusClass = (status) => {
  const map = {
    Active: 'active', Inactive: 'inactive',
    Paid: 'paid', Unpaid: 'unpaid', Partial: 'pending',
    Confirmed: 'confirmed', Pending: 'pending',
    Completed: 'completed', Cancelled: 'inactive',
    InStock: 'instock', Low: 'low', OutOfStock: 'outofstock',
    Dispensed: 'completed',
  };
  return map[status] || 'pending';
};

// Generate patient/doctor code
export const generateCode = (prefix, count) =>
  `${prefix}${String(count + 1).padStart(3, '0')}`;

// Calculate age from DOB
export const calcAge = (dob) => {
  if (!dob) return '—';
  const diff = Date.now() - new Date(dob).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
};

// Truncate text
export const truncate = (str, len = 30) =>
  str && str.length > len ? str.substring(0, len) + '…' : str;

// Debounce
export const debounce = (fn, delay) => {
  let timer;
  return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), delay); };
};
