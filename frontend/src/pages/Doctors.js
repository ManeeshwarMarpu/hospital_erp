import React, { useState, useContext, useEffect, useCallback } from 'react';
import { AppContext } from '../App';
import { DoctorAPI } from '../services/api';

const SPEC_COLORS = {Cardiology:'#ef4444',Endocrinology:'#f59e0b',Neurology:'#8b5cf6',
  'General Medicine':'#14b8a6',Pulmonology:'#3b82f6',Orthopedics:'#ec4899'};
const SPECS = ['Cardiology','Endocrinology','General Medicine','Neurology','Pulmonology',
               'Orthopedics','Pediatrics','Dermatology','Psychiatry','Oncology','Radiology'];
const EMOJI = ['👩‍⚕️','👨‍⚕️'];

export default function Doctors() {
  const { showToast, openModal, closeModal } = useContext(AppContext);
  const [doctors,  setDoctors]  = useState([]);
  const [loading,  setLoading]  = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try { const r = await DoctorAPI.getAll(); setDoctors(r.data); }
    catch { showToast('Failed to load doctors','error'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const viewDoctor = d => openModal(d.fullName,
    <div>
      <div style={{textAlign:'center',marginBottom:20}}>
        <div style={{fontSize:60,marginBottom:8}}>{d.id%2===0?'👨‍⚕️':'👩‍⚕️'}</div>
        <div style={{fontSize:18,fontWeight:700}}>{d.fullName}</div>
        <div style={{color:SPEC_COLORS[d.specialization]||'var(--primary-light)',fontWeight:600}}>{d.specialization}</div>
        <div style={{fontSize:12,color:'var(--text3)',marginTop:4}}>{d.qualification}</div>
      </div>
      <div className="form-grid form-grid-2">
        {[['Doctor Code',d.doctorCode],['Experience',`${d.experienceYears} yrs`],
          ['Rating',`⭐ ${d.rating}/5`],['Consult Fee',`$${d.consultationFee}`],
          ['Availability',d.availabilityDays||'—'],['Status',d.status],
          ['Phone',d.phone||'—'],['Email',d.email||'—'],
        ].map(([k,v])=>(
          <div key={k} style={{background:'var(--bg3)',borderRadius:10,padding:12}}>
            <div style={{fontSize:10,color:'var(--text3)'}}>{k.toUpperCase()}</div>
            <div style={{fontWeight:600,marginTop:2}}>{v}</div>
          </div>
        ))}
        {d.bio && <div style={{background:'var(--bg3)',borderRadius:10,padding:12,gridColumn:'1/-1'}}>
          <div style={{fontSize:10,color:'var(--text3)'}}>BIO</div>
          <div style={{fontSize:13,marginTop:4}}>{d.bio}</div>
        </div>}
      </div>
    </div>
  );

  const addDoctor = () => {
    const f = { fullName:'',specialization:'Cardiology',phone:'',email:'',
                 qualification:'',experienceYears:0,availabilityDays:'',
                 consultationFee:150,bio:'' };
    const set = (k,v) => { f[k]=v; };
    openModal('Add New Doctor',
      <div className="form-grid form-grid-2">
        <div className="form-group"><label>Full Name *</label><input placeholder="Dr. Name" onChange={e=>set('fullName',e.target.value)}/></div>
        <div className="form-group"><label>Specialization</label>
          <select onChange={e=>set('specialization',e.target.value)}>
            {SPECS.map(s=><option key={s}>{s}</option>)}
          </select>
        </div>
        <div className="form-group"><label>Qualification</label><input placeholder="MD, FACC" onChange={e=>set('qualification',e.target.value)}/></div>
        <div className="form-group"><label>Phone</label><input placeholder="555-0000" onChange={e=>set('phone',e.target.value)}/></div>
        <div className="form-group"><label>Email</label><input placeholder="doctor@hospital.com" onChange={e=>set('email',e.target.value)}/></div>
        <div className="form-group"><label>Experience (yrs)</label><input type="number" defaultValue={0} onChange={e=>set('experienceYears',parseInt(e.target.value)||0)}/></div>
        <div className="form-group"><label>Availability Days</label><input placeholder="Mon,Tue,Wed" onChange={e=>set('availabilityDays',e.target.value)}/></div>
        <div className="form-group"><label>Consultation Fee ($)</label><input type="number" defaultValue={150} onChange={e=>set('consultationFee',parseFloat(e.target.value)||150)}/></div>
        <div className="form-group" style={{gridColumn:'1/-1'}}><label>Bio</label><textarea rows={2} onChange={e=>set('bio',e.target.value)}/></div>
      </div>,
      <>
        <button className="btn btn-outline" onClick={closeModal}>Cancel</button>
        <button className="btn btn-primary" onClick={async () => {
          if (!f.fullName) { showToast('Name required','error'); return; }
          try {
            await DoctorAPI.create(f);
            closeModal(); showToast(`${f.fullName} added!`,'success'); load();
          } catch(e) { showToast(e.response?.data?.error||'Save failed','error'); }
        }}>💾 Save Doctor</button>
      </>
    );
  };

  const toggleStatus = async d => {
    const newStatus = d.status === 'Active' ? 'Inactive' : 'Active';
    try {
      await DoctorAPI.update(d.id, { ...d, status: newStatus });
      showToast(`Status updated to ${newStatus}`,'success'); load();
    } catch { showToast('Update failed','error'); }
  };

  if (loading) return <div style={{padding:40,textAlign:'center',color:'var(--text3)'}}>⏳ Loading doctors…</div>;

  return (
    <div>
      <div style={{display:'flex',justifyContent:'flex-end',marginBottom:20}}>
        <button className="btn btn-primary" onClick={addDoctor}>+ Add Doctor</button>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(260px,1fr))',gap:16}}>
        {doctors.map(d => (
          <div key={d.id} className="card" style={{textAlign:'center',position:'relative',overflow:'hidden'}}>
            <div style={{position:'absolute',top:0,left:0,right:0,height:4,background:SPEC_COLORS[d.specialization]||'var(--primary)'}}/>
            <div style={{fontSize:48,margin:'20px 0 8px'}}>{d.id%2===0?'👨‍⚕️':'👩‍⚕️'}</div>
            <div style={{fontWeight:700,fontSize:16,marginBottom:4}}>{d.fullName}</div>
            <div style={{fontSize:12,color:SPEC_COLORS[d.specialization]||'var(--primary-light)',fontWeight:600,marginBottom:6}}>{d.specialization}</div>
            <div style={{fontSize:11,color:'var(--text3)',marginBottom:12}}>{d.qualification}</div>
            <span className={`badge ${d.status==='Active'?'active':d.status==='On_Leave'?'pending':'inactive'}`}>
              {d.status === 'On_Leave' ? 'On Leave' : d.status}
            </span>
            <div style={{marginTop:16,display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,textAlign:'left'}}>
              {[['⭐ Rating',`${d.rating}/5`],['💰 Fee',`$${d.consultationFee}`],
                ['🕒 Exp',`${d.experienceYears} yrs`],['📅 Days',d.availabilityDays||'—']].map(([k,v])=>(
                <div key={k} style={{background:'var(--bg3)',borderRadius:8,padding:8}}>
                  <div style={{fontSize:10,color:'var(--text3)'}}>{k}</div>
                  <div style={{fontWeight:600,fontSize:12}}>{v}</div>
                </div>
              ))}
            </div>
            <div style={{marginTop:12,display:'flex',gap:8}}>
              <button className="btn btn-outline btn-sm" style={{flex:1}} onClick={()=>viewDoctor(d)}>Profile</button>
              <button className="btn btn-outline btn-sm" style={{flex:1}} onClick={()=>toggleStatus(d)}>
                {d.status==='Active'?'Deactivate':'Activate'}
              </button>
            </div>
          </div>
        ))}
        {doctors.length===0 && <div style={{gridColumn:'1/-1',textAlign:'center',padding:40,color:'var(--text3)'}}>No doctors found</div>}
      </div>
    </div>
  );
}
