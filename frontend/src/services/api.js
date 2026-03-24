import axios from 'axios';

const API = axios.create({ baseURL: '/api', timeout: 15000 });

API.interceptors.request.use(config => {
  const token = localStorage.getItem('medcore_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('medcore_token');
      localStorage.removeItem('medcore_user');
      window.location.reload();
    }
    return Promise.reject(err);
  }
);

export const AuthAPI = {
  login:    (creds) => API.post('/auth/login', creds),
  register: (data)  => API.post('/auth/register', data),
  me:       ()      => API.get('/auth/me'),
};

export const PatientAPI = {
  getAll:   (params)    => API.get('/patients', { params }),
  getById:  (id)        => API.get(`/patients/${id}`),
  create:   (data)      => API.post('/patients', data),
  update:   (id, data)  => API.put(`/patients/${id}`, data),
  delete:   (id)        => API.delete(`/patients/${id}`),
  stats:    ()          => API.get('/patients/stats'),
  byDoctor: (docId)     => API.get(`/patients/by-doctor/${docId}`),
  checkin:  (id)        => API.put(`/patients/${id}/checkin`),
};

export const DoctorAPI = {
  getAll:   (params)    => API.get('/doctors', { params }),
  getById:  (id)        => API.get(`/doctors/${id}`),
  create:   (data)      => API.post('/doctors', data),
  update:   (id, data)  => API.put(`/doctors/${id}`, data),
  delete:   (id)        => API.delete(`/doctors/${id}`),
  available:(day)       => API.get('/doctors/available', { params: { day } }),
  stats:    ()          => API.get('/doctors/stats'),
};

export const AppointmentAPI = {
  getAll:   (params)    => API.get('/appointments', { params }),
  getById:  (id)        => API.get(`/appointments/${id}`),
  create:   (data)      => API.post('/appointments', data),
  update:   (id, data)  => API.put(`/appointments/${id}`, data),
  delete:   (id)        => API.delete(`/appointments/${id}`),
  today:    ()          => API.get('/appointments/today'),
  stats:    ()          => API.get('/appointments/stats'),
  checkin:  (id)        => API.put(`/appointments/${id}/checkin`),
};

export const InvoiceAPI = {
  getAll:   (params)    => API.get('/invoices', { params }),
  getById:  (id)        => API.get(`/invoices/${id}`),
  create:   (data)      => API.post('/invoices', data),
  update:   (id, data)  => API.put(`/invoices/${id}`, data),
  markPaid: (id, data)  => API.put(`/invoices/${id}/pay`, data),
  delete:   (id)        => API.delete(`/invoices/${id}`),
  stats:    ()          => API.get('/invoices/stats'),
  monthly:  ()          => API.get('/invoices/revenue/monthly'),
};

export const MedicineAPI = {
  getAll:       (params)   => API.get('/medicines', { params }),
  getById:      (id)       => API.get(`/medicines/${id}`),
  create:       (data)     => API.post('/medicines', data),
  update:       (id, data) => API.put(`/medicines/${id}`, data),
  updateStock:  (id, data) => API.put(`/medicines/${id}/stock`, data),
  delete:       (id)       => API.delete(`/medicines/${id}`),
  lowStock:     ()         => API.get('/medicines/low-stock'),
  outOfStock:   ()         => API.get('/medicines/out-of-stock'),
  expiring:     ()         => API.get('/medicines/expiring'),
  stockHistory: (id)       => API.get(`/medicines/${id}/stock-history`),
  stats:        ()         => API.get('/medicines/stats'),
};

export const PrescriptionAPI = {
  getAll:   (params)  => API.get('/prescriptions', { params }),
  getById:  (id)      => API.get(`/prescriptions/${id}`),
  create:   (data)    => API.post('/prescriptions', data),
  dispense: (id)      => API.put(`/prescriptions/${id}/dispense`),
  cancel:   (id)      => API.put(`/prescriptions/${id}/cancel`),
  delete:   (id)      => API.delete(`/prescriptions/${id}`),
  stats:    ()        => API.get('/prescriptions/stats'),
};

export const ReportsAPI = {
  dashboard:    () => API.get('/reports/dashboard'),
  patients:     () => API.get('/reports/patients'),
  appointments: () => API.get('/reports/appointments'),
  revenue:      () => API.get('/reports/revenue'),
  pharmacy:     () => API.get('/reports/pharmacy'),
};

export const UserAPI = {
  getAll:   (params)    => API.get('/users', { params }),
  getById:  (id)        => API.get(`/users/${id}`),
  create:   (data)      => API.post('/auth/register', data),
  update:   (id, data)  => API.put(`/users/${id}`, data),
  delete:   (id)        => API.delete(`/users/${id}`),
  toggle:   (id)        => API.put(`/users/${id}/toggle`),
};

export const LabAPI = {
  getAll:   (params)    => API.get('/lab-tests', { params }),
  getById:  (id)        => API.get(`/lab-tests/${id}`),
  create:   (data)      => API.post('/lab-tests', data),
  update:   (id, data)  => API.put(`/lab-tests/${id}`, data),
  uploadResult: (id, data) => API.put(`/lab-tests/${id}/result`, data),
  complete: (id)        => API.put(`/lab-tests/${id}/complete`),
  delete:   (id)        => API.delete(`/lab-tests/${id}`),
  stats:    ()          => API.get('/lab-tests/stats'),
};

export default API;
