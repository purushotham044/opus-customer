// Simple in-memory app state. Replace with AsyncStorage/Backend as needed.

const appState = {
  companyInfo: {
    companyName: 'medway',
    typeOfBusiness: 'Multi-sector services platform',
    servicesOffered: 'Healthcare, Home Services, Automobile, Appliance Services',
    phone: '+91-9876543210',
    email: 'support@opus.com',
    address: 'Chennai, Tamil Nadu, India',
    photo: null,
  },
  onlineStatus: true,
  user: {
    name: null,
    phone: null,
    email: null,
    isLoggedIn: false,
  },
  // New: simple multi-account store (in-memory)
  accounts: [], // each: { id, name, email, phone, password }
  lastUsedAccountId: null,
  stats: {
    totalRequests: 0,
    acceptedRequests: 0,
  },
  notifications: [],
  selectedSector: 'home',
  kyc: { uploaded: false, data: null },
  bankAccounts: [],
  employees: [],
  bookings: [],
  currentAssignBookingId: null,
  tickets: [],
};

export const getCompanyInfo = () => ({ ...appState.companyInfo });

export const setCompanyInfo = (updates) => {
  appState.companyInfo = { ...appState.companyInfo, ...updates };
  return { ...appState.companyInfo };
};

export const getOnlineStatus = () => appState.onlineStatus;
export const setOnlineStatus = (value) => { appState.onlineStatus = !!value; return appState.onlineStatus; };

export const setUser = (user) => {
  appState.user = { ...appState.user, ...user, isLoggedIn: true };
  // propagate to profile/company info if provided
  if (user?.name) appState.companyInfo.companyName = user.name;
  if (user?.phone) appState.companyInfo.phone = user.phone;
  if (user?.email) appState.companyInfo.email = user.email;
  return { ...appState.user };
};

export const getUser = () => ({ ...appState.user });

export const logout = () => {
  appState.user = { name: null, phone: null, email: null, isLoggedIn: false };
  appState.onlineStatus = false;
  return true;
};

// Accounts helpers (in-memory)
export const getAccounts = () => appState.accounts.map(a => ({ ...a }));
export const addAccount = (account) => {
  const id = account?.id || String(Date.now());
  const newAcc = {
    id,
    name: account?.name || account?.fullName || 'User',
    email: account?.email || null,
    phone: account?.phone || null,
    password: account?.password || null,
  };
  // Avoid duplicate by email or phone
  const exists = appState.accounts.find(a => (newAcc.email && a.email === newAcc.email) || (newAcc.phone && a.phone === newAcc.phone));
  if (!exists) {
    appState.accounts = [newAcc, ...appState.accounts];
  }
  appState.lastUsedAccountId = (exists ? exists.id : newAcc.id);
  return exists || newAcc;
};
export const setLastUsedAccountId = (id) => { appState.lastUsedAccountId = id; return id; };
export const getLastUsedAccount = () => appState.accounts.find(a => a.id === appState.lastUsedAccountId) || null;

export const findAccountByLogin = (login) => {
  if (!login) return null;
  const key = String(login).toLowerCase();
  return appState.accounts.find(a => (a.email && a.email.toLowerCase() === key) || (a.phone && a.phone === key)) || null;
};

export const authenticate = ({ login, password }) => {
  const acc = findAccountByLogin(login);
  if (!acc) return { ok: false, reason: 'not_found' };
  if (acc.password && password && acc.password !== password) {
    return { ok: false, reason: 'bad_credentials' };
  }
  setLastUsedAccountId(acc.id);
  setUser({ name: acc.name, email: acc.email, phone: acc.phone });
  return { ok: true, account: { ...acc } };
};

// Simple job stats
export const recordJobRequest = () => { appState.stats.totalRequests += 1; return { ...appState.stats }; };
export const recordJobAccepted = () => { appState.stats.acceptedRequests += 1; return { ...appState.stats }; };
export const getStats = () => ({ ...appState.stats });

// Notifications
export const pushNotification = (n) => {
  const id = n?.id || String(Date.now());
  const note = { id, type: n?.type || 'order', title: n?.title || 'New request', sub: n?.sub || '', time: n?.time || 'just now', read: false };
  appState.notifications = [note, ...appState.notifications];
  return note;
};
export const getNotifications = () => appState.notifications.map(n => ({ ...n }));
export const clearNotifications = () => { appState.notifications = []; return []; };

// Selected sector for Add Services defaults
export const setSelectedSector = (sector) => {
  const allowed = ['home','healthcare','appliance','automobile'];
  if (allowed.includes(sector)) appState.selectedSector = sector;
  return appState.selectedSector;
};
export const getSelectedSector = () => appState.selectedSector;

// KYC
export const getKyc = () => ({ ...appState.kyc });
export const setKyc = (updates) => { appState.kyc = { ...appState.kyc, ...updates }; return getKyc(); };

// Bank accounts (in-memory persistence)
export const getBankAccounts = () => appState.bankAccounts.map(b => ({ ...b }));
export const setBankAccounts = (list) => { appState.bankAccounts = Array.isArray(list) ? list.map(b => ({ ...b })) : []; return getBankAccounts(); };
export const upsertBankAccount = (account) => {
  const list = getBankAccounts();
  const idx = list.findIndex(a => a.id === account.id);
  let next = [];
  if (idx >= 0) {
    list[idx] = { ...list[idx], ...account };
    next = list;
  } else {
    // enforce maximum of 3 accounts
    if (list.length >= 3) return list;
    next = [{ ...account, id: account.id || Date.now() }, ...list];
  }
  setBankAccounts(next);
  return getBankAccounts();
};
export const removeBankAccountById = (id) => {
  setBankAccounts(getBankAccounts().filter(a => a.id !== id));
  return getBankAccounts();
};

// Employees
export const getEmployees = () => appState.employees.map(e => ({ ...e }));
export const addEmployee = (employee) => {
  const id = employee?.id || String(Date.now());
  const newEmp = { id, status: employee?.status || 'active', avatar: employee?.avatar || null, photo: employee?.photo || null, ...employee };
  appState.employees = [newEmp, ...appState.employees];
  return newEmp;
};
export const removeEmployee = (id) => {
  appState.employees = appState.employees.filter(e => e.id !== id);
  return getEmployees();
};

// Bookings
export const getBookings = () => appState.bookings.map(b => ({ ...b }));
export const addBooking = (booking) => {
  const id = booking?.id || String(Date.now());
  const newBooking = { id, status: booking?.status || 'New', partnerId: booking?.partnerId || null, partnerName: booking?.partnerName || null, createdAt: booking?.createdAt || new Date().toISOString(), ...booking };
  appState.bookings = [newBooking, ...appState.bookings];
  return newBooking;
};
export const markBookingInProgress = (id) => {
  appState.bookings = appState.bookings.map(b => b.id === id ? { ...b, status: 'InProgress' } : b);
  return getBookings();
};
export const completeBooking = (id) => {
  // Find the booking to get the partner ID
  const booking = appState.bookings.find(b => b.id === id);
  
  // Mark booking as completed
  appState.bookings = appState.bookings.map(b => b.id === id ? { ...b, status: 'Completed', completedAt: new Date().toISOString() } : b);
  
  // If there was a partner assigned, mark them as available again
  if (booking && booking.partnerId) {
    appState.employees = appState.employees.map(e => 
      e.id === booking.partnerId ? { ...e, status: 'active' } : e
    );
  }
  
  return getBookings();
};

export const cancelBooking = (id) => {
  // Find the booking to get the partner ID
  const booking = appState.bookings.find(b => b.id === id);
  
  // Mark booking as cancelled
  appState.bookings = appState.bookings.map(b => b.id === id ? { ...b, status: 'Cancelled', cancelledAt: new Date().toISOString() } : b);
  
  // If there was a partner assigned, mark them as available again
  if (booking && booking.partnerId) {
    appState.employees = appState.employees.map(e => 
      e.id === booking.partnerId ? { ...e, status: 'active' } : e
    );
  }
  
  return getBookings();
};
export const setCurrentAssignBooking = (id) => { appState.currentAssignBookingId = id; return id; };
export const getCurrentAssignBooking = () => appState.currentAssignBookingId;
export const assignPartnerToBooking = (bookingId, employee) => {
  // Mark partner busy
  appState.employees = appState.employees.map(e => e.id === employee.id ? { ...e, status: 'inactive' } : e);
  // Update existing booking
  let updated = false;
  appState.bookings = appState.bookings.map(b => {
    if (b.id === bookingId) {
      updated = true;
      return { ...b, status: 'Assigned', partnerId: employee.id, partnerName: employee.name, partnerPhone: employee.phone, partnerPhoto: employee.photo || null, assignedAt: new Date().toISOString() };
    }
    return b;
  });
  if (!updated) {
    // fallback: create a new booking
    assignPartnerToNewBooking(employee);
  }
  return getBookings();
};
export const assignPartnerToNewBooking = (employee, bookingInfo = {}) => {
  // Mark partner busy
  appState.employees = appState.employees.map(e => e.id === employee.id ? { ...e, status: 'inactive' } : e);
  // Create a simple booking entry
  const defaultBooking = {
    customerName: bookingInfo.customerName || 'Customer',
    location: bookingInfo.location || 'Nearby',
    serviceName: bookingInfo.serviceName || (employee.role || 'Service'),
    amount: bookingInfo.amount || '—',
    paymentMode: bookingInfo.paymentMode || '—',
    status: 'Assigned',
    partnerId: employee.id,
    partnerName: employee.name,
    partnerPhone: employee.phone,
    partnerPhoto: employee.photo || null,
    createdAt: new Date().toISOString(),
    assignedAt: new Date().toISOString(),
  };
  return addBooking(defaultBooking);
};

// Tickets
export const getTickets = () => appState.tickets.map(t => ({ ...t }));
export const addTicket = (ticket) => {
  const id = ticket?.id || String(Date.now());
  const newTicket = {
    id,
    title: ticket?.title || 'Support Ticket',
    category: ticket?.category || 'Other',
    orderRef: ticket?.orderRef || '',
    description: ticket?.description || '',
    status: ticket?.status || 'Pending',
    updatedAt: ticket?.updatedAt || new Date().toISOString(),
  };
  appState.tickets = [newTicket, ...appState.tickets];
  return newTicket;
};

// Earnings / Insights helpers
const parseAmountToNumber = (amount) => {
  if (typeof amount === 'number') return amount;
  if (!amount) return 0;
  const n = Number(String(amount).replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? n : 0;
};

const isSameDay = (aIso, bIso) => {
  if (!aIso || !bIso) return false;
  const a = new Date(aIso);
  const b = new Date(bIso);
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
};

const isWithinLastDays = (iso, days) => {
  if (!iso) return false;
  const d = new Date(iso).getTime();
  const now = Date.now();
  return d >= now - days * 24 * 60 * 60 * 1000;
};

export const getEarningsSummary = () => {
  const list = getBookings();
  const nowIso = new Date().toISOString();
  const todayCompleted = list.filter(b => b.status === 'Completed' && isSameDay(b.createdAt, nowIso));
  const todayAmount = todayCompleted.reduce((sum, b) => sum + parseAmountToNumber(b.amount), 0);

  const weeklyList = list.filter(b => isWithinLastDays(b.createdAt, 7));
  const weeklyAmount = weeklyList
    .filter(b => b.status === 'Completed' || b.status === 'InProgress')
    .reduce((sum, b) => sum + parseAmountToNumber(b.amount), 0);

  const total = list.length;
  const accepted = list.filter(b => b.status === 'Assigned' || b.status === 'InProgress' || b.status === 'Completed').length;
  const acceptancePct = total ? Math.round((accepted / total) * 100) : 0;

  return {
    todayAmount,
    todayCompletedCount: todayCompleted.length,
    weeklyAmount,
    acceptancePct,
  };
};

// Dev helpers
export const clearFakeBookings = () => {
  // Remove demo/test bookings created via the dev button
  appState.bookings = appState.bookings.filter(b => !(b.customerName === 'Test User' || b.serviceName === 'Demo Service'));
  return getBookings();
};

export const clearAllBookings = () => {
  appState.bookings = [];
  return getBookings();
};

export default appState;


