import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Dashboard from './pages/Dashboard';
import Patients from './pages/Patients';
import Doctors from './pages/Doctors';
import Appointments from './pages/Appointments';
import Billing from './pages/Billing';
import Pharmacy from './pages/Pharmacy';
import Reports from './pages/Reports';
import StaffManagement from './pages/StaffManagement';
import Prescriptions from './pages/Prescriptions';
import LabTests from './pages/LabTests';
import Login from './pages/Login';
import Toast from './components/Toast';
import Modal from './components/Modal';
import './App.css';

export const AppContext = React.createContext(null);

// Role-based page access
export const ROLE_PAGES = {
  ADMIN:        ['dashboard','patients','doctors','appointments','billing','pharmacy','reports','staff','prescriptions','lab'],
  RECEPTIONIST: ['dashboard','patients','doctors','appointments'],
  DOCTOR:       ['dashboard','patients','appointments','prescriptions','lab'],
  PHARMACIST:   ['dashboard','pharmacy','prescriptions'],
  BILLING_STAFF:['dashboard','billing','reports'],
  LAB_STAFF:    ['dashboard','lab','reports'],
};

const ALL_PAGES = {
  dashboard:     { title: 'Dashboard Overview',        component: Dashboard },
  patients:      { title: 'Patient Management',         component: Patients },
  doctors:       { title: 'Doctor Management',          component: Doctors },
  appointments:  { title: 'Appointment Scheduling',     component: Appointments },
  billing:       { title: 'Billing & Invoices',         component: Billing },
  pharmacy:      { title: 'Pharmacy Management',        component: Pharmacy },
  reports:       { title: 'Reports & Analytics',        component: Reports },
  staff:         { title: 'Staff Management',           component: StaffManagement },
  prescriptions: { title: 'Prescriptions',              component: Prescriptions },
  lab:           { title: 'Lab Tests & Reports',        component: LabTests },
};

function App() {
  const [user, setUser]   = useState(null);
  const [page, setPage]   = useState('dashboard');
  const [toast, setToast] = useState(null);
  const [modal, setModal] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('medcore_token');
    const stored = localStorage.getItem('medcore_user');
    if (token && stored) {
      try { setUser(JSON.parse(stored)); } catch { logout(); }
    }
  }, []);

  const logout = () => {
    localStorage.removeItem('medcore_token');
    localStorage.removeItem('medcore_user');
    setUser(null);
    setPage('dashboard');
  };

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  const openModal  = (title, body, footer) => setModal({ title, body, footer });
  const closeModal = () => setModal(null);

  const navigateTo = (p) => {
    const allowed = ROLE_PAGES[user?.role] || [];
    if (allowed.includes(p)) setPage(p);
    else showToast('Access denied for your role', 'error');
  };

  const ctx = { page, setPage: navigateTo, showToast, openModal, closeModal, user, logout };

  if (!user) {
    return (
      <AppContext.Provider value={ctx}>
        <Login onLogin={u => { setUser(u); setPage('dashboard'); }} />
        {toast && <Toast msg={toast.msg} type={toast.type} />}
      </AppContext.Provider>
    );
  }

  const PageComponent = ALL_PAGES[page]?.component || Dashboard;

  return (
    <AppContext.Provider value={ctx}>
      <div className="app">
        <Sidebar page={page} setPage={navigateTo} user={user} />
        <div className="main">
          <Topbar title={ALL_PAGES[page]?.title || ''} user={user} onLogout={logout} />
          <div className="content fade-in" key={page}>
            <PageComponent />
          </div>
        </div>
      </div>
      {toast  && <Toast msg={toast.msg} type={toast.type} />}
      {modal  && <Modal title={modal.title} body={modal.body} footer={modal.footer} onClose={closeModal} />}
    </AppContext.Provider>
  );
}

export default App;
