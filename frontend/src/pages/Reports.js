import React, { useState, useEffect } from 'react';
import { ReportsAPI, InvoiceAPI } from '../services/api';

export default function Reports() {
  const [tab,   setTab]   = useState('overview');
  const [data,  setData]  = useState({});
  const [monthly, setMonthly] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      ReportsAPI.dashboard(), ReportsAPI.patients(),
      ReportsAPI.appointments(), ReportsAPI.revenue(), ReportsAPI.pharmacy(),
      InvoiceAPI.monthly()
    ]).then(([dash, pat, apt, rev, pha, mon]) => {
      setData({ dash:dash.data, pat:pat.data, apt:apt.data, rev:rev.data, pha:pha.data });
      setMonthly(mon.data);
    }).catch(()=>{})
    .finally(()=>setLoading(false));
  }, []);

  if (loading) return <div style={{padding:40,textAlign:'center',color:'var(--text3)'}}>⏳ Loading reports…</div>;

  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const maxRev = monthly.length ? Math.max(...monthly.map(m=>parseFloat(m.total)||0),1) : 1;

  return (
    <div>
      <div className="tabs mb-16">
        {[['overview','📊 Overview'],['patients','🧑‍⚕️ Patients'],['revenue','💰 Revenue'],['pharmacy','💊 Pharmacy']].map(([t,label])=>(
          <div key={t} className={`tab${tab===t?' active':''}`} onClick={()=>setTab(t)}>{label}</div>
        ))}
      </div>

      {tab==='overview' && (
        <div>
          <div className="stats-grid">
            {[
              {label:'Total Patients',     value:data.dash?.totalPatients,     icon:'🧑‍⚕️', color:'#14b8a6'},
              {label:'Total Doctors',      value:data.dash?.totalDoctors,      icon:'👨‍⚕️', color:'#3b82f6'},
              {label:"Today's Apts",       value:data.dash?.todayAppointments, icon:'📅',   color:'#f59e0b'},
              {label:'Monthly Revenue',    value:`$${Number(data.dash?.monthlyRevenue||0).toLocaleString()}`, icon:'💳', color:'#22c55e'},
            ].map(s=>(
              <div key={s.label} className="stat-card">
                <div className="stat-icon">{s.icon}</div>
                <div className="stat-value" style={{color:s.color}}>{s.value??'—'}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>
          <div className="grid-2">
            <div className="card">
              <div className="card-header"><div className="card-title">📈 Monthly Revenue</div></div>
              {monthly.length === 0
                ? <div style={{padding:20,color:'var(--text3)',textAlign:'center'}}>No revenue data yet</div>
                : monthly.map(m=>{
                    const pct = Math.round((parseFloat(m.total)/maxRev)*100);
                    return (
                      <div key={m.month} style={{display:'flex',alignItems:'center',gap:12,padding:'10px 0',borderBottom:'1px solid var(--border)'}}>
                        <div style={{width:32,fontSize:12,color:'var(--text3)'}}>{MONTHS[(m.month-1)%12]}</div>
                        <div style={{flex:1}}><div className="progress-bar"><div className="progress-fill" style={{width:`${pct}%`}}/></div></div>
                        <div style={{fontWeight:700,color:'var(--primary-light)',minWidth:70,textAlign:'right'}}>${Number(m.total).toLocaleString()}</div>
                      </div>
                    );
                  })
              }
            </div>
            <div className="card">
              <div className="card-header"><div className="card-title">📋 System Summary</div></div>
              {[
                ['Active Patients',         data.dash?.activePatients],
                ['Pending Appointments',    data.dash?.pendingAppointments],
                ['Outstanding Payments',    `$${Number(data.dash?.outstandingAmount||0).toLocaleString()}`],
                ['Low Stock Medicines',     data.dash?.lowStockCount],
                ['Out of Stock',            data.dash?.outOfStockCount],
              ].map(([k,v])=>(
                <div key={k} style={{display:'flex',justifyContent:'space-between',padding:'12px 0',borderBottom:'1px solid var(--border)'}}>
                  <span style={{fontSize:13,color:'var(--text2)'}}>{k}</span>
                  <span style={{fontWeight:700,color:'var(--primary-light)'}}>{v??'—'}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab==='patients' && (
        <div>
          <div className="grid-3 mb-20">
            {[['Total Patients',data.pat?.total],['Active',data.pat?.active],['New This Month',data.pat?.newThisMonth]].map(([l,v])=>(
              <div key={l} className="card" style={{textAlign:'center',padding:20}}>
                <div style={{fontSize:28,fontWeight:700,color:'var(--primary-light)'}}>{v??'—'}</div>
                <div style={{fontSize:12,color:'var(--text3)',marginTop:4}}>{l}</div>
              </div>
            ))}
          </div>
          <div className="card">
            <div className="card-header"><div className="card-title">Patient Breakdown</div></div>
            {[['✅ Active Patients', data.pat?.active, data.pat?.total],
              ['❌ Inactive Patients', data.pat?.inactive, data.pat?.total],
              ['🆕 New This Month', data.pat?.newThisMonth, data.pat?.total],
            ].map(([label, val, total])=>{
              const pct = total ? Math.round((val/total)*100) : 0;
              return (
                <div key={label} style={{padding:'14px 0',borderBottom:'1px solid var(--border)'}}>
                  <div style={{display:'flex',justifyContent:'space-between',marginBottom:6}}>
                    <span style={{fontSize:13}}>{label}</span>
                    <span style={{fontWeight:700}}>{val??0} <span style={{color:'var(--text3)',fontSize:12}}>({pct}%)</span></span>
                  </div>
                  <div className="progress-bar"><div className="progress-fill" style={{width:`${pct}%`}}/></div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab==='revenue' && (
        <div>
          <div className="grid-3 mb-20">
            {[['Monthly Revenue',`$${Number(data.rev?.monthlyRevenue||0).toLocaleString()}`],
              ['Total Collected',`$${Number(data.rev?.totalCollected||0).toLocaleString()}`],
              ['Outstanding',`$${Number(data.rev?.outstanding||0).toLocaleString()}`]
            ].map(([l,v])=>(
              <div key={l} className="card" style={{textAlign:'center',padding:20}}>
                <div style={{fontSize:28,fontWeight:700,color:'var(--primary-light)'}}>{v}</div>
                <div style={{fontSize:12,color:'var(--text3)',marginTop:4}}>{l}</div>
              </div>
            ))}
          </div>
          <div className="card">
            <div className="card-header"><div className="card-title">Monthly Revenue Chart</div></div>
            {monthly.length===0
              ? <div style={{padding:20,color:'var(--text3)',textAlign:'center'}}>No revenue data yet — create some invoices first</div>
              : monthly.map(m=>{
                  const pct=Math.round((parseFloat(m.total)/maxRev)*100);
                  return (
                    <div key={m.month} style={{display:'flex',alignItems:'center',gap:12,padding:'12px 0',borderBottom:'1px solid var(--border)'}}>
                      <div style={{width:36,fontSize:13,fontWeight:600}}>{MONTHS[(m.month-1)%12]}</div>
                      <div style={{flex:1}}><div className="progress-bar"><div className="progress-fill" style={{width:`${pct}%`}}/></div></div>
                      <div style={{fontWeight:700,color:'var(--primary-light)',minWidth:80,textAlign:'right'}}>${Number(m.total).toLocaleString()}</div>
                    </div>
                  );
                })
            }
          </div>
        </div>
      )}

      {tab==='pharmacy' && (
        <div>
          <div className="grid-3 mb-20">
            {[['Total Medicines',data.pha?.totalMedicines],
              ['Total Prescriptions',data.pha?.totalPrescriptions],
              ['Pending Rx',data.pha?.pendingPrescriptions]
            ].map(([l,v])=>(
              <div key={l} className="card" style={{textAlign:'center',padding:20}}>
                <div style={{fontSize:28,fontWeight:700,color:'var(--primary-light)'}}>{v??'—'}</div>
                <div style={{fontSize:12,color:'var(--text3)',marginTop:4}}>{l}</div>
              </div>
            ))}
          </div>
          <div className="card">
            <div className="card-header"><div className="card-title">Pharmacy Alerts</div></div>
            {[
              ['⚠️ Low Stock Medicines',   data.pha?.lowStock,         'var(--accent)'],
              ['🚫 Out of Stock',           data.pha?.outOfStock,       'var(--danger)'],
              ['📅 Expiring Soon (90d)',    data.pha?.expiringSoon,     '#f59e0b'],
              ['📋 Prescriptions This Month',data.pha?.prescriptionsThisMonth,'var(--primary-light)'],
            ].map(([label,val,color])=>(
              <div key={label} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'14px 0',borderBottom:'1px solid var(--border)'}}>
                <span style={{fontSize:13}}>{label}</span>
                <span style={{fontWeight:800,fontSize:18,color:color}}>{val??0}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
