import React from 'react';
import { ROLE_PAGES } from '../App';
import './Sidebar.css';

const ALL_NAV = [
  { section: 'Main', items: [
    { id: 'dashboard', icon: '⬛', label: 'Dashboard' },
  ]},
  { section: 'Clinical', items: [
    { id: 'patients',      icon: '🧑', label: 'Patients' },
    { id: 'doctors',       icon: '👨', label: 'Doctors' },
    { id: 'appointments',  icon: '📅', label: 'Appointments' },
    { id: 'prescriptions', icon: '📋', label: 'Prescriptions' },
    { id: 'lab',           icon: '🔬', label: 'Lab Tests' },
  ]},
  { section: 'Operations', items: [
    { id: 'billing',  icon: '💳', label: 'Billing' },
    { id: 'pharmacy', icon: '💊', label: 'Pharmacy' },
    { id: 'reports',  icon: '📈', label: 'Reports' },
  ]},
  { section: 'Admin', items: [
    { id: 'staff', icon: '👥', label: 'Staff Management' },
  ]},
];

const ROLE_LABELS = {
  ADMIN: 'System Admin',
  RECEPTIONIST: 'Receptionist',
  DOCTOR: 'Doctor',
  PHARMACIST: 'Pharmacist',
  BILLING_STAFF: 'Billing Staff',
  LAB_STAFF: 'Lab Staff',
};

const ROLE_COLORS = {
  ADMIN: '#ef4444',
  RECEPTIONIST: '#14b8a6',
  DOCTOR: '#3b82f6',
  PHARMACIST: '#8b5cf6',
  BILLING_STAFF: '#f59e0b',
  LAB_STAFF: '#22c55e',
};

export default function Sidebar({ page, setPage, user }) {
  const allowed = ROLE_PAGES[user?.role] || [];
  const roleColor = ROLE_COLORS[user?.role] || 'var(--primary-light)';

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">⚕</div>
        <div>
          <div className="logo-text">MedCore ERP</div>
          <div className="logo-sub">Hospital System</div>
        </div>
      </div>

      {user && (
        <div className="sidebar-role-badge" style={{ borderColor: roleColor }}>
          <div className="role-dot" style={{ background: roleColor }}></div>
          <span style={{ color: roleColor }}>{ROLE_LABELS[user.role] || user.role}</span>
        </div>
      )}

      <nav className="sidebar-nav">
        {ALL_NAV.map(group => {
          const visibleItems = group.items.filter(i => allowed.includes(i.id));
          if (!visibleItems.length) return null;
          return (
            <div key={group.section} className="nav-section">
              <div className="nav-label">{group.section}</div>
              {visibleItems.map(item => (
                <div
                  key={item.id}
                  className={`nav-item${page === item.id ? ' active' : ''}`}
                  onClick={() => setPage(item.id)}
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span className="nav-text">{item.label}</span>
                </div>
              ))}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
