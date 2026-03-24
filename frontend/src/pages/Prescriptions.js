import React, { useState, useContext, useEffect, useCallback } from 'react';
import { AppContext } from '../App';
import { PrescriptionAPI, PatientAPI, DoctorAPI, MedicineAPI } from '../services/api';

export default function Prescriptions() {
  const { showToast, openModal, closeModal, user } = useContext(AppContext);
  const [prescriptions, setPrescriptions] = useState([]);
  const [patients, setPatients]   = useState([]);
  const [doctors,  setDoctors]    = useState([]);
  const [medicines,setMedicines]  = useState([]);
  const [loading,  setLoading]    = useState(true);
  const [search,   setSearch]     = useState('');
  const [statusFilter, setStatus] = useState('');
  const [tab, setTab]             = useState('all');

  const isDoctor     = user?.role === 'DOCTOR';
  const isPharmacist = user?.role === 'PHARMACIST';

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      const [pRes, patRes, docRes, medRes] = await Promise.all([
        PrescriptionAPI.getAll(params),
        PatientAPI.getAll(),
        DoctorAPI.getAll(),
        MedicineAPI.getAll(),
      ]);
      setPrescriptions(Array.isArray(pRes.data) ? pRes.data : []);
      setPatients(Array.isArray(patRes.data) ? patRes.data : []);
      setDoctors(Array.isArray(docRes.data) ? docRes.data : []);
      setMedicines(Array.isArray(medRes.data) ? medRes.data : []);
    } catch { showToast('Failed to load prescriptions', 'error'); }
    finally   { setLoading(false); }
  }, [search, statusFilter]);

  useEffect(() => { load(); }, [load]);

  const filtered = prescriptions.filter(p => {
    if (tab === 'pending') return p.status === 'PENDING';
    if (tab === 'dispensed') return p.status === 'DISPENSED';
    if (tab === 'cancelled') return p.status === 'CANCELLED';
    return true;
  });

  const viewPrescription = rx => openModal(`Prescription #${rx.id}`,
    <div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:16}}>
        {[['Patient', rx.patient?.fullName||'—'],['Doctor', rx.doctor?.fullName||'—'],
          ['Date', rx.prescribedDate||'—'],['Status', rx.status]
        ].map(([k,v])=>(
          <div key={k} style={{background:'var(--bg3)',borderRadius:10,padding:12}}>
            <div style={{fontSize:10,color:'var(--text3)'}}>{k.toUpperCase()}</div>
            <div style={{fontWeight:600,marginTop:2}}>{v}</div>
          </div>
        ))}
      </div>
      {rx.notes && <div style={{background:'var(--bg3)',borderRadius:10,padding:12,marginBottom:16}}>
        <div style={{fontSize:10,color:'var(--text3)',marginBottom:4}}>NOTES</div>
        <div style={{fontSize:13}}>{rx.notes}</div>
      </div>}
      <div style={{fontWeight:600,marginBottom:10}}>Prescribed Medicines</div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Medicine</th><th>Dosage</th><th>Frequency</th><th>Duration</th></tr></thead>
          <tbody>
            {(rx.prescriptionItems||rx.items||[]).map((item,i)=>(
              <tr key={i}>
                <td style={{fontWeight:600}}>{item.medicine?.name||item.medicineName||'—'}</td>
                <td>{item.dosage||'—'}</td>
                <td>{item.frequency||'—'}</td>
                <td>{item.duration||'—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>,
    isPharmacist && rx.status === 'PENDING' ? (
      <>
        <button className="btn btn-outline" onClick={closeModal}>Close</button>
        <button className="btn btn-primary" onClick={async()=>{
          try { await PrescriptionAPI.dispense(rx.id); closeModal(); showToast('Medicines dispensed!','success'); load(); }
          catch { showToast('Failed to dispense','error'); }
        }}>✅ Dispense Medicines</button>
      </>
    ) : null
  );

  const addPrescription = () => {
    const items = [{ medicineId:'', dosage:'', frequency:'', duration:'' }];
    const f = { patientId:'', doctorId:'', notes:'' };
    const set = (k,v) => { f[k]=v; };
    const setItem = (idx,k,v) => { items[idx][k]=v; };

    openModal('New Prescription',
      <div>
        <div className="form-grid form-grid-2" style={{marginBottom:16}}>
          <div className="form-group"><label>Patient *</label>
            <select onChange={e=>set('patientId',e.target.value)}>
              <option value="">Select patient…</option>
              {patients.map(p=><option key={p.id} value={p.id}>{p.fullName}</option>)}
            </select>
          </div>
          <div className="form-group"><label>Doctor *</label>
            <select onChange={e=>set('doctorId',e.target.value)}>
              <option value="">Select doctor…</option>
              {doctors.map(d=><option key={d.id} value={d.id}>{d.fullName}</option>)}
            </select>
          </div>
          <div className="form-group" style={{gridColumn:'1/-1'}}><label>Notes</label>
            <textarea rows={2} placeholder="Diagnosis notes…" onChange={e=>set('notes',e.target.value)}/>
          </div>
        </div>
        <div style={{fontWeight:600,marginBottom:10}}>Medicines</div>
        {items.map((item,idx)=>(
          <div key={idx} className="form-grid" style={{gridTemplateColumns:'2fr 1fr 1fr 1fr',gap:8,marginBottom:8}}>
            <select onChange={e=>setItem(idx,'medicineId',e.target.value)}>
              <option value="">Select medicine…</option>
              {medicines.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
            <input placeholder="Dosage" onChange={e=>setItem(idx,'dosage',e.target.value)}/>
            <input placeholder="Frequency" onChange={e=>setItem(idx,'frequency',e.target.value)}/>
            <input placeholder="Duration" onChange={e=>setItem(idx,'duration',e.target.value)}/>
          </div>
        ))}
      </div>,
      <>
        <button className="btn btn-outline" onClick={closeModal}>Cancel</button>
        <button className="btn btn-primary" onClick={async()=>{
          if (!f.patientId||!f.doctorId) { showToast('Patient & doctor required','error'); return; }
          try {
            await PrescriptionAPI.create({
              patient:{id:parseInt(f.patientId)},
              doctor:{id:parseInt(f.doctorId)},
              notes:f.notes,
              prescriptionItems:items.filter(i=>i.medicineId).map(i=>({
                medicine:{id:parseInt(i.medicineId)},
                dosage:i.dosage,frequency:i.frequency,duration:i.duration
              }))
            });
            closeModal(); showToast('Prescription created!','success'); load();
          } catch(e){ showToast(e.response?.data?.error||'Failed','error'); }
        }}>💾 Save Prescription</button>
      </>
    );
  };

  const dispense = async (id) => {
    try { await PrescriptionAPI.dispense(id); showToast('Medicines dispensed!','success'); load(); }
    catch { showToast('Failed to dispense','error'); }
  };

  const cancel = async (id) => {
    if (!window.confirm('Cancel this prescription?')) return;
    try { await PrescriptionAPI.cancel(id); showToast('Prescription cancelled','error'); load(); }
    catch { showToast('Failed to cancel','error'); }
  };

  const statusColor = s => ({PENDING:'#f59e0b',DISPENSED:'#22c55e',CANCELLED:'#ef4444'}[s]||'#888');

  return (
    <div>
      <div style={{display:'flex',gap:8,marginBottom:20}}>
        {['all','pending','dispensed','cancelled'].map(t=>(
          <button key={t} onClick={()=>setTab(t)}
            className={`btn ${tab===t?'btn-primary':'btn-outline'} btn-sm`}
            style={{textTransform:'capitalize'}}>{t==='all'?'All Prescriptions':t}</button>
        ))}
        <div style={{marginLeft:'auto',display:'flex',gap:8}}>
          <input style={{width:200}} placeholder="Search…" value={search} onChange={e=>setSearch(e.target.value)}/>
          {(isDoctor || user?.role==='ADMIN') &&
            <button className="btn btn-primary" onClick={addPrescription}>+ New Prescription</button>}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">📋 Prescriptions ({filtered.length})</div>
        </div>
        {loading
          ? <div style={{padding:40,textAlign:'center',color:'var(--text3)'}}>⏳ Loading…</div>
          : <div className="table-wrap">
              <table>
                <thead><tr><th>Rx #</th><th>Patient</th><th>Doctor</th><th>Date</th><th>Items</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {filtered.map(rx=>(
                    <tr key={rx.id}>
                      <td style={{fontFamily:'monospace',fontWeight:600,color:'var(--primary-light)'}}>{rx.id}</td>
                      <td style={{fontWeight:600}}>{rx.patient?.fullName||'—'}</td>
                      <td style={{color:'var(--text3)',fontSize:13}}>{rx.doctor?.fullName||'—'}</td>
                      <td style={{fontSize:12}}>{rx.prescribedDate||'—'}</td>
                      <td><span style={{background:'var(--bg3)',padding:'3px 9px',borderRadius:20,fontSize:12}}>
                        {(rx.prescriptionItems||rx.items||[]).length} items
                      </span></td>
                      <td><span style={{padding:'3px 10px',borderRadius:20,fontSize:11,fontWeight:600,
                        background:`${statusColor(rx.status)}22`,color:statusColor(rx.status)}}>
                        {rx.status}
                      </span></td>
                      <td><div className="flex gap-10">
                        <button className="btn btn-outline btn-sm" onClick={()=>viewPrescription(rx)}>View</button>
                        {isPharmacist && rx.status==='PENDING' &&
                          <button className="btn btn-primary btn-sm" onClick={()=>dispense(rx.id)}>Dispense</button>}
                        {(isDoctor||user?.role==='ADMIN') && rx.status==='PENDING' &&
                          <button className="btn btn-danger btn-sm" onClick={()=>cancel(rx.id)}>Cancel</button>}
                      </div></td>
                    </tr>
                  ))}
                  {filtered.length===0&&<tr><td colSpan={7} style={{textAlign:'center',padding:40,color:'var(--text3)'}}>No prescriptions found</td></tr>}
                </tbody>
              </table>
            </div>
        }
      </div>
    </div>
  );
}
