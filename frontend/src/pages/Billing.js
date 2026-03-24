import React, { useState, useContext, useEffect, useCallback } from 'react';
import { AppContext } from '../App';
import { InvoiceAPI, PatientAPI } from '../services/api';

export default function Billing() {
  const { showToast, openModal, closeModal } = useContext(AppContext);
  const [invoices, setInvoices] = useState([]);
  const [patients, setPatients] = useState([]);
  const [stats,    setStats]    = useState(null);
  const [filter,   setFilter]   = useState('');
  const [loading,  setLoading]  = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = filter ? { status: filter } : {};
      const [iRes, pRes, sRes] = await Promise.all([
        InvoiceAPI.getAll(params), PatientAPI.getAll(), InvoiceAPI.stats()
      ]);
      setInvoices(iRes.data); setPatients(pRes.data); setStats(sRes.data);
    } catch { showToast('Failed to load billing','error'); }
    finally   { setLoading(false); }
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  const markPaid = async id => {
    try { await InvoiceAPI.markPaid(id); showToast('Invoice marked as paid ✓','success'); load(); }
    catch { showToast('Update failed','error'); }
  };

  const viewInvoice = inv => openModal(`Invoice ${inv.invoiceNumber}`,
    <div style={{border:'1px solid var(--border2)',borderRadius:10,padding:20}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'start',marginBottom:20}}>
        <div>
          <div style={{fontSize:24,fontWeight:800,color:'var(--primary-light)'}}>INVOICE</div>
          <div style={{color:'var(--text3)',fontSize:13}}>{inv.invoiceNumber}</div>
        </div>
        <span className={`badge ${inv.status?.toLowerCase()}`}>{inv.status}</span>
      </div>
      <div className="form-grid form-grid-2" style={{marginBottom:20}}>
        <div><div style={{fontSize:11,color:'var(--text3)'}}>PATIENT</div><div style={{fontWeight:600}}>{inv.patient?.fullName}</div></div>
        <div><div style={{fontSize:11,color:'var(--text3)'}}>DATE</div><div style={{fontWeight:600}}>{inv.invoiceDate}</div></div>
        <div><div style={{fontSize:11,color:'var(--text3)'}}>DUE DATE</div><div style={{fontWeight:600}}>{inv.dueDate}</div></div>
        <div><div style={{fontSize:11,color:'var(--text3)'}}>PAYMENT METHOD</div><div style={{fontWeight:600}}>{inv.paymentMethod}</div></div>
      </div>
      <table style={{width:'100%'}}>
        {[['Consultation Fee', inv.consultationFee],['Pharmacy Charges', inv.pharmacyCharges],
          ['Lab Charges', inv.labCharges],['Other Charges', inv.otherCharges],
          ['Discount', `-$${inv.discount}`]
        ].filter(([,v])=>parseFloat(v)!==0).map(([k,v])=>(
          <tr key={k} style={{borderBottom:'1px solid var(--border)'}}>
            <td style={{padding:'8px 0',color:'var(--text3)',fontSize:12}}>{k}</td>
            <td style={{textAlign:'right',fontWeight:600}}>${v}</td>
          </tr>
        ))}
        <tr>
          <td style={{padding:'12px 0',fontWeight:700,fontSize:15}}>TOTAL</td>
          <td style={{textAlign:'right',fontWeight:800,fontSize:18,color:'var(--primary-light)'}}>${inv.totalAmount}</td>
        </tr>
      </table>
      {inv.notes && <div style={{marginTop:12,fontSize:12,color:'var(--text3)'}}><strong>Notes:</strong> {inv.notes}</div>}
    </div>
  );

  const addInvoice = () => {
    const f = { patientId:'', consultationFee:150, pharmacyCharges:0,
                 labCharges:0, otherCharges:0, discount:0, paymentMethod:'Cash', notes:'' };
    const set = (k,v) => { f[k]=v; };
    openModal('Create Invoice',
      <div className="form-grid form-grid-2">
        <div className="form-group" style={{gridColumn:'1/-1'}}><label>Patient *</label>
          <select onChange={e=>set('patientId',e.target.value)}>
            <option value="">Select patient…</option>
            {patients.map(p=><option key={p.id} value={p.id}>{p.fullName} ({p.patientCode})</option>)}
          </select>
        </div>
        <div className="form-group"><label>Consultation Fee ($)</label><input type="number" defaultValue={150} onChange={e=>set('consultationFee',e.target.value)}/></div>
        <div className="form-group"><label>Pharmacy Charges ($)</label><input type="number" defaultValue={0} onChange={e=>set('pharmacyCharges',e.target.value)}/></div>
        <div className="form-group"><label>Lab Charges ($)</label><input type="number" defaultValue={0} onChange={e=>set('labCharges',e.target.value)}/></div>
        <div className="form-group"><label>Other Charges ($)</label><input type="number" defaultValue={0} onChange={e=>set('otherCharges',e.target.value)}/></div>
        <div className="form-group"><label>Discount ($)</label><input type="number" defaultValue={0} onChange={e=>set('discount',e.target.value)}/></div>
        <div className="form-group"><label>Payment Method</label>
          <select onChange={e=>set('paymentMethod',e.target.value)}>
            {['Cash','Card','Insurance','Online','Cheque'].map(m=><option key={m}>{m}</option>)}
          </select>
        </div>
        <div className="form-group" style={{gridColumn:'1/-1'}}><label>Notes</label><textarea rows={2} onChange={e=>set('notes',e.target.value)}/></div>
      </div>,
      <>
        <button className="btn btn-outline" onClick={closeModal}>Cancel</button>
        <button className="btn btn-primary" onClick={async () => {
          if (!f.patientId) { showToast('Select a patient','error'); return; }
          try {
            await InvoiceAPI.create(f);
            closeModal(); showToast('Invoice created!','success'); load();
          } catch(e) { showToast(e.response?.data?.error||'Create failed','error'); }
        }}>💾 Create Invoice</button>
      </>
    );
  };

  return (
    <div>
      <div className="stats-grid" style={{gridTemplateColumns:'repeat(4,1fr)'}}>
        {[
          {label:'Monthly Revenue', value:`$${Number(stats?.monthlyRevenue||0).toLocaleString()}`, icon:'💰', color:'var(--primary-light)'},
          {label:'Total Collected',  value:`$${Number(stats?.totalCollected||0).toLocaleString()}`,  icon:'✅', color:'var(--success)'},
          {label:'Outstanding',      value:`$${Number(stats?.outstanding||0).toLocaleString()}`,      icon:'⏳', color:'var(--accent)'},
          {label:'Total Invoices',   value: stats?.totalInvoices||0,                                  icon:'🧾', color:'var(--text)'},
        ].map(s=>(
          <div key={s.label} className="stat-card">
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-value" style={{color:s.color}}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>
      <div className="card">
        <div className="card-header">
          <div className="card-title">💳 Invoice History ({invoices.length})</div>
          <div className="flex gap-10">
            <select style={{width:140}} value={filter} onChange={e=>setFilter(e.target.value)}>
              <option value="">All Status</option>
              {['Paid','Unpaid','Partial','Cancelled'].map(s=><option key={s}>{s}</option>)}
            </select>
            <button className="btn btn-primary btn-sm" onClick={addInvoice}>+ New Invoice</button>
          </div>
        </div>
        {loading
          ? <div style={{padding:40,textAlign:'center',color:'var(--text3)'}}>⏳ Loading…</div>
          : <div className="table-wrap">
              <table>
                <thead><tr><th>Invoice #</th><th>Patient</th><th>Date</th><th>Consult</th><th>Pharmacy</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {invoices.map(inv=>(
                    <tr key={inv.id}>
                      <td style={{fontWeight:700,color:'var(--primary-light)'}}>{inv.invoiceNumber}</td>
                      <td>{inv.patient?.fullName}</td>
                      <td style={{fontSize:12}}>{inv.invoiceDate}</td>
                      <td>${inv.consultationFee}</td>
                      <td>${inv.pharmacyCharges}</td>
                      <td style={{fontWeight:700}}>${inv.totalAmount}</td>
                      <td><span className={`badge ${inv.status?.toLowerCase()}`}>{inv.status}</span></td>
                      <td><div className="flex gap-10">
                        <button className="btn btn-outline btn-sm" onClick={()=>viewInvoice(inv)}>View</button>
                        {inv.status!=='Paid'&&<button className="btn btn-primary btn-sm" onClick={()=>markPaid(inv.id)}>Pay</button>}
                      </div></td>
                    </tr>
                  ))}
                  {invoices.length===0 && <tr><td colSpan={8} style={{textAlign:'center',padding:30,color:'var(--text3)'}}>No invoices found</td></tr>}
                </tbody>
              </table>
            </div>
        }
      </div>
    </div>
  );
}
