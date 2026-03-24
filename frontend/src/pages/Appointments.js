import React, { useState, useContext, useEffect, useCallback } from 'react';
import { AppContext } from '../App';
import { AppointmentAPI, PatientAPI, DoctorAPI } from '../services/api';

export default function Appointments() {
  const { showToast, openModal, closeModal, user } = useContext(AppContext);
  const [apts,    setApts]    = useState([]);
  const [patients,setPatients]= useState([]);
  const [doctors, setDoctors] = useState([]);
  const [filter,  setFilter]  = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = filter ? { status: filter } : {};
      const [aRes, pRes, dRes] = await Promise.all([
        AppointmentAPI.getAll(params), PatientAPI.getAll(), DoctorAPI.getAll()
      ]);
      setApts(aRes.data); setPatients(pRes.data); setDoctors(dRes.data);
    } catch { showToast('Failed to load appointments','error'); }
    finally   { setLoading(false); }
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  const updateStatus = async (id, status) => {
    try {
      await AppointmentAPI.update(id, { status });
      showToast('Status updated','success'); load();
    } catch { showToast('Update failed','error'); }
  };

  const deleteApt = async id => {
    if (!window.confirm('Delete this appointment?')) return;
    try { await AppointmentAPI.delete(id); showToast('Appointment deleted','error'); load(); }
    catch { showToast('Delete failed','error'); }
  };

  const addApt = () => {
    const f = { patientId:'', doctorId:'', appointmentDate:'', appointmentTime:'09:00',
                 type:'Consultation', chiefComplaint:'', notes:'' };
    const set = (k,v) => { f[k]=v; };
    openModal('Book Appointment',
      <div className="form-grid form-grid-2">
        <div className="form-group"><label>Patient *</label>
          <select onChange={e=>set('patientId',e.target.value)}>
            <option value="">Select patient…</option>
            {patients.map(p=><option key={p.id} value={p.id}>{p.fullName} ({p.patientCode})</option>)}
          </select>
        </div>
        <div className="form-group"><label>Doctor *</label>
          <select onChange={e=>set('doctorId',e.target.value)}>
            <option value="">Select doctor…</option>
            {doctors.map(d=><option key={d.id} value={d.id}>{d.fullName} — {d.specialization}</option>)}
          </select>
        </div>
        <div className="form-group"><label>Date *</label><input type="date" onChange={e=>set('appointmentDate',e.target.value)}/></div>
        <div className="form-group"><label>Time *</label><input type="time" defaultValue="09:00" onChange={e=>set('appointmentTime',e.target.value)}/></div>
        <div className="form-group"><label>Type</label>
          <select onChange={e=>set('type',e.target.value)}>
            {['Consultation','Follow_up','New_Patient','Emergency','Referral'].map(t=>(
              <option key={t} value={t}>{t.replace('_',' ')}</option>
            ))}
          </select>
        </div>
        <div className="form-group"><label>Chief Complaint</label><input onChange={e=>set('chiefComplaint',e.target.value)}/></div>
        <div className="form-group" style={{gridColumn:'1/-1'}}><label>Notes</label><textarea rows={2} onChange={e=>set('notes',e.target.value)}/></div>
      </div>,
      <>
        <button className="btn btn-outline" onClick={closeModal}>Cancel</button>
        <button className="btn btn-primary" onClick={async () => {
          if (!f.patientId || !f.doctorId || !f.appointmentDate) {
            showToast('Patient, doctor and date are required','error'); return;
          }
          try {
            await AppointmentAPI.create(f);
            closeModal(); showToast('Appointment booked!','success'); load();
          } catch(e) { showToast(e.response?.data?.error||'Booking failed','error'); }
        }}>📅 Book</button>
      </>
    );
  };

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20}}>
        <select style={{width:160}} value={filter} onChange={e=>setFilter(e.target.value)}>
          <option value="">All Status</option>
          {['Pending','Confirmed','Completed','Cancelled','No_Show'].map(s=>(
            <option key={s} value={s}>{s.replace('_',' ')}</option>
          ))}
        </select>
        <button className="btn btn-primary" onClick={addApt}>+ Book Appointment</button>
      </div>
      <div className="card">
        <div className="card-header">
          <div className="card-title">📅 All Appointments ({apts.length})</div>
        </div>
        {loading
          ? <div style={{padding:40,textAlign:'center',color:'var(--text3)'}}>⏳ Loading…</div>
          : <div className="table-wrap">
              <table>
                <thead><tr><th>Code</th><th>Patient</th><th>Doctor</th><th>Date & Time</th><th>Type</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {apts.map(a=>(
                    <tr key={a.id}>
                      <td style={{fontWeight:700,color:'var(--primary-light)',fontSize:12}}>{a.appointmentCode}</td>
                      <td style={{fontWeight:500}}>{a.patient?.fullName}</td>
                      <td style={{color:'var(--text3)',fontSize:13}}>{a.doctor?.fullName}</td>
                      <td><div>{a.appointmentDate}</div><div style={{fontSize:11,color:'var(--text3)'}}>{a.appointmentTime}</div></td>
                      <td><span className="badge confirmed" style={{fontSize:11}}>{a.type?.replace('_',' ')}</span></td>
                      <td><span className={`badge ${a.status?.toLowerCase()?.replace('_','')}`}>{a.status?.replace('_',' ')}</span></td>
                      <td><div className="flex gap-10">
                        <select style={{fontSize:12,padding:'4px 6px',borderRadius:6,border:'1px solid var(--border)',background:'var(--bg3)',color:'var(--text)'}}
                          value={a.status} onChange={e=>updateStatus(a.id,e.target.value)}>
                          {['Pending','Confirmed','Completed','Cancelled','No_Show'].map(s=>(
                            <option key={s} value={s}>{s.replace('_',' ')}</option>
                          ))}
                        </select>
                        <button className="btn btn-danger btn-sm" onClick={()=>deleteApt(a.id)}>Del</button>
                      </div></td>
                    </tr>
                  ))}
                  {apts.length===0 && <tr><td colSpan={7} style={{textAlign:'center',padding:30,color:'var(--text3)'}}>No appointments found</td></tr>}
                </tbody>
              </table>
            </div>
        }
      </div>
    </div>
  );
}
