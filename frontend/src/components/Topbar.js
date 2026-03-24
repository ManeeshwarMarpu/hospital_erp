import React from 'react';
import './Topbar.css';

const ROLE_COLORS = {
  ADMIN: '#ef4444', RECEPTIONIST: '#14b8a6', DOCTOR: '#3b82f6',
  PHARMACIST: '#8b5cf6', BILLING_STAFF: '#f59e0b', LAB_STAFF: '#22c55e',
};
const ROLE_LABELS = {
  ADMIN:'Admin', RECEPTIONIST:'Receptionist', DOCTOR:'Doctor',
  PHARMACIST:'Pharmacist', BILLING_STAFF:'Billing Staff', LAB_STAFF:'Lab Staff',
};

export default function Topbar({ title, user, onLogout }) {
  const roleColor = ROLE_COLORS[user?.role] || 'var(--primary-light)';
  return (
    <div className="topbar">
      <div className="topbar-title">{title}</div>
      <div className="topbar-right">
        <div className="topbar-user">
          <div className="topbar-avatar" style={{background:roleColor}}>
            {user?.fullName?.[0] || '?'}
          </div>
          <div>
            <div className="topbar-name">{user?.fullName || 'User'}</div>
            <div className="topbar-role" style={{color:roleColor}}>
              {ROLE_LABELS[user?.role] || user?.role || ''}
            </div>
          </div>
        </div>
        <button className="btn btn-outline btn-sm" onClick={onLogout} title="Logout">
          🚪 Logout
        </button>
      </div>
    </div>
  );
}
