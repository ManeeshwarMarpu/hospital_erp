import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from '../App';
import { ReportsAPI, AppointmentAPI } from '../services/api';

const ROLE_WELCOME = {
  ADMIN: { icon: '👑', msg: 'Full system access' },
  RECEPTIONIST: { icon: '💁', msg: 'Front desk management' },
  DOCTOR: { icon: '👨‍⚕️', msg: 'Patient consultations' },
  PHARMACIST: { icon: '💊', msg: 'Pharmacy operations' },
  BILLING_STAFF: { icon: '💳', msg: 'Billing & invoices' },
  LAB_STAFF: { icon: '🔬', msg: 'Lab tests & results' },
};

export default function Dashboard() {
  const { setPage, user } = useContext(AppContext);
  const [stats,  setStats]  = useState(null);
  const [today,  setToday]  = useState([]);
  const [loading, setLoading] = useState(true);

  const roleInfo = ROLE_WELCOME[user?.role] || { icon: '🏥', msg: '' };

  useEffect(() => {
    Promise.all([ReportsAPI.dashboard(), AppointmentAPI.today()])
      .then(([s, t]) => { setStats(s.data); setToday(t.data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{padding:60,textAlign:'center'}}>
      <div style={{fontSize:32,marginBottom:12}}>⏳</div>
      <div style={{color:'var(--text3)'}}>Loading dashboard…</div>
    </div>
  );

  const allCards = [
    { label:'Total Patients', value: stats?.totalPatients ?? '—', icon:'🧑‍⚕️', color:'#14b8a6',
      sub:`${stats?.activePatients ?? 0} active`, page:'patients' },
    { label:"Today's Appointments", value: stats?.todayAppointments ?? '—', icon:'📅', color:'#f59e0b',
      sub:`${stats?.pendingAppointments ?? 0} pending`, page:'appointments' },
    { label:'Monthly Revenue', value: stats?.monthlyRevenue != null ? `$${Number(stats.monthlyRevenue).toLocaleString()}` : '—',
      icon:'💳', color:'#3b82f6', sub:`$${Number(stats?.outstandingAmount ?? 0).toLocaleString()} outstanding`, page:'billing' },
    { label:'Low / Out of Stock', value: (stats?.lowStockCount ?? 0) + (stats?.outOfStockCount ?? 0),
      icon:'💊', color:'#ef4444', sub:`${stats?.outOfStockCount ?? 0} out of stock`, page:'pharmacy' },
    { label:'Total Doctors', value: stats?.totalDoctors ?? '—', icon:'👨‍⚕️', color:'#8b5cf6',
      sub:'Medical staff', page:'doctors' },
    { label:'Pending Prescriptions', value: stats?.pendingPrescriptions ?? '—', icon:'📋', color:'#22c55e',
      sub:'Awaiting dispense', page:'prescriptions' },
  ];

  // Filter cards based on role
  const roleCardMap = {
    ADMIN:         allCards,
    RECEPTIONIST:  [allCards[0], allCards[1]],
    DOCTOR:        [allCards[0], allCards[1], allCards[5]],
    PHARMACIST:    [allCards[3], allCards[5]],
    BILLING_STAFF: [allCards[2]],
    LAB_STAFF:     [allCards[0], allCards[1]],
  };
  const cards = roleCardMap[user?.role] || allCards.slice(0,4);

  return (
    <div>
      {/* Welcome banner */}
      <div style={{background:'linear-gradient(135deg,var(--card),var(--card2))',
        border:'1px solid var(--border)',borderRadius:16,padding:'20px 24px',
        marginBottom:24,display:'flex',alignItems:'center',gap:16}}>
        <div style={{fontSize:40}}>{roleInfo.icon}</div>
        <div>
          <div style={{fontSize:20,fontWeight:700}}>Welcome back, {user?.fullName?.split(' ')[0]}!</div>
          <div style={{color:'var(--text3)',fontSize:13,marginTop:2}}>{roleInfo.msg} · {new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}</div>
        </div>
      </div>

      {/* Stats grid */}
      <div style={{display:'grid',gridTemplateColumns:`repeat(${Math.min(cards.length,4)},1fr)`,gap:16,marginBottom:24}}>
        {cards.map(s => (
          <div key={s.label} className="stat-card" onClick={() => setPage(s.page)}
            style={{cursor:'pointer',transition:'transform .2s,border-color .2s'}}
            onMouseEnter={e => { e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.borderColor=s.color+'66'; }}
            onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.borderColor=''; }}>
            <div className="stat-icon" style={{color:s.color,opacity:.6,fontSize:26}}>{s.icon}</div>
            <div className="stat-value" style={{color:s.color}}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
            <div className="stat-change" style={{color:'var(--text3)'}}>{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid-2 mb-20">
        {/* Today's appointments */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">📅 Today's Appointments</div>
            <button className="btn btn-primary btn-sm" onClick={() => setPage('appointments')}>View All</button>
          </div>
          {today.length === 0
            ? <div style={{padding:'30px 0',color:'var(--text3)',textAlign:'center',fontSize:14}}>
                <div style={{fontSize:32,marginBottom:8}}>📭</div>No appointments today
              </div>
            : <div className="table-wrap">
                <table>
                  <thead><tr><th>Patient</th><th>Doctor</th><th>Time</th><th>Status</th></tr></thead>
                  <tbody>
                    {today.slice(0,8).map(a => (
                      <tr key={a.id}>
                        <td style={{fontWeight:600}}>{a.patient?.fullName}</td>
                        <td style={{color:'var(--text3)',fontSize:13}}>{a.doctor?.fullName}</td>
                        <td style={{fontSize:12}}>{a.appointmentTime}</td>
                        <td><span className={`badge ${a.status?.toLowerCase()}`}>{a.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
          }
        </div>

        {/* Quick stats / shortcuts */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">⚡ Quick Actions</div>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
            {[
              {label:'Register Patient', icon:'🧑‍⚕️', page:'patients', color:'#14b8a6'},
              {label:'Book Appointment', icon:'📅', page:'appointments', color:'#f59e0b'},
              {label:'View Prescriptions', icon:'📋', page:'prescriptions', color:'#22c55e'},
              {label:'Lab Tests', icon:'🔬', page:'lab', color:'#3b82f6'},
              {label:'Billing', icon:'💳', page:'billing', color:'#8b5cf6'},
              {label:'Pharmacy', icon:'💊', page:'pharmacy', color:'#ef4444'},
            ].map(q => (
              <button key={q.label} onClick={() => setPage(q.page)}
                style={{padding:'14px 12px',borderRadius:12,border:`1px solid ${q.color}33`,
                  background:`${q.color}0d`,cursor:'pointer',textAlign:'left',
                  display:'flex',alignItems:'center',gap:10,transition:'all .2s',
                  color:'var(--text)',fontSize:13,fontWeight:600}}
                onMouseEnter={e => { e.currentTarget.style.background=`${q.color}1a`; e.currentTarget.style.transform='translateY(-1px)'; }}
                onMouseLeave={e => { e.currentTarget.style.background=`${q.color}0d`; e.currentTarget.style.transform=''; }}>
                <span style={{fontSize:20,color:q.color}}>{q.icon}</span>
                {q.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* System stats row */}
      {stats && (
        <div className="card">
          <div className="card-header">
            <div className="card-title">📊 System Overview</div>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(5,1fr)',gap:0}}>
            {[
              ['👨‍⚕️ Doctors',      stats.totalDoctors,        '#8b5cf6'],
              ['🧑‍⚕️ Active Patients', stats.activePatients,   '#14b8a6'],
              ['📅 Pending Appts', stats.pendingAppointments,   '#f59e0b'],
              ['⚠️ Low Stock',      stats.lowStockCount,        '#ef4444'],
              ['💰 Outstanding',   `$${Number(stats.outstandingAmount||0).toLocaleString()}`, '#3b82f6'],
            ].map(([label, val, color], i, arr) => (
              <div key={label} style={{padding:'16px 20px',borderRight:i<arr.length-1?'1px solid var(--border)':'none',
                textAlign:'center'}}>
                <div style={{fontSize:22,fontWeight:700,color}}>{val ?? '—'}</div>
                <div style={{fontSize:11,color:'var(--text3)',marginTop:4}}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
