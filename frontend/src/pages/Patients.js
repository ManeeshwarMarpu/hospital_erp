import React, { useState, useContext, useEffect, useCallback } from 'react';
import { AppContext } from '../App';
import { PatientAPI, DoctorAPI } from '../services/api';

const COLORS = ['#14b8a6','#f59e0b','#3b82f6','#8b5cf6','#ec4899','#ef4444'];
const initials = n => n ? n.split(' ').map(x=>x[0]).join('').slice(0,2) : '?';

export default function Patients() {
  const { showToast, openModal, closeModal } = useContext(AppContext);
  const [patients, setPatients] = useState([]);
  const [doctors,  setDoctors]  = useState([]);
  const [search,   setSearch]   = useState('');
  const [filter,   setFilter]   = useState('');
  const [loading,  setLoading]  = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (filter) params.status = filter;
      const [pRes, dRes] = await Promise.all([PatientAPI.getAll(params), DoctorAPI.getAll()]);
      setPatients(pRes.data);
      setDoctors(dRes.data);
    } catch { showToast('Failed to load patients', 'error'); }
    finally   { setLoading(false); }
  }, [search, filter]);

  useEffect(() => { load(); }, [load]);

  const viewPatient = p => openModal(`Patient: ${p.fullName}`,
    <div className="form-grid form-grid-2">
      {[
        ['Patient Code', p.patientCode],
        ['Date of Birth', p.dateOfBirth || '—'],
        ['Gender', p.gender || '—'],
        ['Blood Type', p.bloodType || '—'],
        ['Phone', p.phone || '—'],
        ['Email', p.email || '—'],
        ['City', p.city || '—'],
        ['Status', p.status],
        ['Emergency Contact', p.emergencyContact || '—'],
        ['Emergency Phone', p.emergencyPhone || '—'],
        ['Assigned Doctor', p.assignedDoctor?.fullName || 'Unassigned'],
        ['Allergies', p.allergies || 'None'],
        ['Medical History', p.medicalHistory || 'None'],
        ['Current Medications', p.currentMedications || 'None'],
      ].map(([k, v]) => (
        <div key={k} style={{background:'var(--bg3)',borderRadius:10,padding:14,
          gridColumn:['Medical History','Current Medications','Allergies','Email'].includes(k)?'1/-1':''}}>
          <div style={{fontSize:10,color:'var(--text3)',marginBottom:4}}>{k.toUpperCase()}</div>
          <div style={{fontWeight:600}}>{v}</div>
        </div>
      ))}
    </div>
  );

  const deletePatient = async id => {
    if (!window.confirm('Delete this patient?')) return;
    try {
      await PatientAPI.delete(id);
      showToast('Patient deleted', 'error');
      load();
    } catch { showToast('Delete failed', 'error'); }
  };

  const addPatient = () => {
    const f = { fullName:'',phone:'',email:'',bloodType:'A+',gender:'Male',
                 city:'',address:'',dateOfBirth:'',medicalHistory:'',
                 allergies:'',emergencyContact:'',emergencyPhone:'',
                 assignedDoctorId:'' };
    const set = (k,v) => { f[k]=v; };
    openModal('Register New Patient',
      <div className="form-grid form-grid-2">
        <div className="form-group"><label>Full Name *</label><input placeholder="John Doe" onChange={e=>set('fullName',e.target.value)}/></div>
        <div className="form-group"><label>Gender</label>
          <select onChange={e=>set('gender',e.target.value)}>
            <option>Male</option><option>Female</option><option>Other</option>
          </select>
        </div>
        <div className="form-group"><label>Date of Birth</label><input type="date" onChange={e=>set('dateOfBirth',e.target.value)}/></div>
        <div className="form-group"><label>Blood Type</label>
          <select onChange={e=>set('bloodType',e.target.value)}>
            {['A+','A-','B+','B-','O+','O-','AB+','AB-'].map(b=><option key={b}>{b}</option>)}
          </select>
        </div>
        <div className="form-group"><label>Phone</label><input placeholder="555-0000" onChange={e=>set('phone',e.target.value)}/></div>
        <div className="form-group"><label>Email</label><input placeholder="email@example.com" onChange={e=>set('email',e.target.value)}/></div>
        <div className="form-group"><label>City</label><input placeholder="Austin" onChange={e=>set('city',e.target.value)}/></div>
        <div className="form-group"><label>Assigned Doctor</label>
          <select onChange={e=>set('assignedDoctorId',e.target.value)}>
            <option value="">Unassigned</option>
            {doctors.map(d=><option key={d.id} value={d.id}>{d.fullName}</option>)}
          </select>
        </div>
        <div className="form-group" style={{gridColumn:'1/-1'}}><label>Address</label><input onChange={e=>set('address',e.target.value)}/></div>
        <div className="form-group"><label>Emergency Contact</label><input onChange={e=>set('emergencyContact',e.target.value)}/></div>
        <div className="form-group"><label>Emergency Phone</label><input onChange={e=>set('emergencyPhone',e.target.value)}/></div>
        <div className="form-group" style={{gridColumn:'1/-1'}}><label>Medical History</label><textarea rows={2} onChange={e=>set('medicalHistory',e.target.value)}/></div>
        <div className="form-group"><label>Allergies</label><input onChange={e=>set('allergies',e.target.value)}/></div>
        <div className="form-group"><label>Current Medications</label><input onChange={e=>set('currentMedications',e.target.value)}/></div>
      </div>,
      <>
        <button className="btn btn-outline" onClick={closeModal}>Cancel</button>
        <button className="btn btn-primary" onClick={async () => {
          if (!f.fullName) { showToast('Name is required','error'); return; }
          try {
            const payload = { ...f };
            if (f.assignedDoctorId) payload.assignedDoctor = { id: parseInt(f.assignedDoctorId) };
            delete payload.assignedDoctorId;
            await PatientAPI.create(payload);
            closeModal(); showToast('Patient registered!','success'); load();
          } catch(e) { showToast(e.response?.data?.error || 'Save failed','error'); }
        }}>💾 Save Patient</button>
      </>
    );
  };

  return (
    <div>
      <div style={{display:'flex',justifyContent:'flex-end',marginBottom:20}}>
        <button className="btn btn-primary" onClick={addPatient}>+ Add Patient</button>
      </div>
      <div className="card">
        <div className="card-header">
          <div className="card-title">🧑‍⚕️ Patient Registry ({patients.length})</div>
          <div className="flex gap-10">
            <input style={{width:200}} placeholder="Search patients…" value={search} onChange={e=>setSearch(e.target.value)}/>
            <select style={{width:140}} value={filter} onChange={e=>setFilter(e.target.value)}>
              <option value="">All Status</option><option>Active</option><option>Inactive</option>
            </select>
          </div>
        </div>
        {loading
          ? <div style={{padding:40,textAlign:'center',color:'var(--text3)'}}>⏳ Loading…</div>
          : <div className="table-wrap">
              <table>
                <thead><tr><th>Patient</th><th>Age/Gender</th><th>Contact</th><th>Blood</th><th>Assigned Doctor</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {patients.map((p,i) => {
                    const age = p.dateOfBirth ? Math.floor((new Date()-new Date(p.dateOfBirth))/31557600000) : '—';
                    return (
                      <tr key={p.id}>
                        <td><div className="flex items-center gap-10">
                          <div style={{width:36,height:36,borderRadius:'50%',background:`${COLORS[i%6]}22`,
                            color:COLORS[i%6],display:'flex',alignItems:'center',justifyContent:'center',
                            fontWeight:700,fontSize:13}}>{initials(p.fullName)}</div>
                          <div>
                            <div style={{fontWeight:600}}>{p.fullName}</div>
                            <div style={{fontSize:11,color:'var(--text3)'}}>{p.patientCode}</div>
                          </div>
                        </div></td>
                        <td>{age}y / {p.gender?.[0] || '—'}</td>
                        <td><div style={{fontSize:12}}>{p.phone}</div><div style={{fontSize:11,color:'var(--text3)'}}>{p.email}</div></td>
                        <td><span className="badge inactive">{p.bloodType || '—'}</span></td>
                        <td style={{fontSize:13}}>{p.assignedDoctor?.fullName || <span style={{color:'var(--text3)'}}>Unassigned</span>}</td>
                        <td><span className={`badge ${p.status?.toLowerCase()}`}>{p.status}</span></td>
                        <td><div className="flex gap-10">
                          <button className="btn btn-outline btn-sm" onClick={()=>viewPatient(p)}>View</button>
                          <button className="btn btn-danger btn-sm" onClick={()=>deletePatient(p.id)}>Del</button>
                        </div></td>
                      </tr>
                    );
                  })}
                  {patients.length===0 && <tr><td colSpan={7} style={{textAlign:'center',padding:30,color:'var(--text3)'}}>No patients found</td></tr>}
                </tbody>
              </table>
            </div>
        }
      </div>
    </div>
  );
}
