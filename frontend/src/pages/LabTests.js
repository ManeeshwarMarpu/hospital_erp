import React, { useState, useContext, useEffect, useCallback } from 'react';
import { AppContext } from '../App';
import { LabAPI, PatientAPI, DoctorAPI } from '../services/api';

const TEST_TYPES = ['CBC','LFT','KFT','Blood Sugar','Thyroid Profile','Lipid Profile','Urine Analysis','X-Ray','MRI','CT Scan','ECG','Echo','Culture & Sensitivity'];
const statusColor = s => ({REQUESTED:'#f59e0b',IN_PROGRESS:'#3b82f6',COMPLETED:'#22c55e',CANCELLED:'#ef4444'}[s]||'#888');

export default function LabTests() {
  const { showToast, openModal, closeModal, user } = useContext(AppContext);
  const [tests,    setTests]    = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors,  setDoctors]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [tab,      setTab]      = useState('all');
  const [search,   setSearch]   = useState('');

  const isDoctor   = user?.role === 'DOCTOR';
  const isLabStaff = user?.role === 'LAB_STAFF';

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      const [tRes, pRes, dRes] = await Promise.all([
        LabAPI.getAll(params),
        PatientAPI.getAll(),
        DoctorAPI.getAll(),
      ]);
      setTests(Array.isArray(tRes.data) ? tRes.data : []);
      setPatients(Array.isArray(pRes.data) ? pRes.data : []);
      setDoctors(Array.isArray(dRes.data) ? dRes.data : []);
    } catch { showToast('Failed to load lab tests', 'error'); }
    finally   { setLoading(false); }
  }, [search]);

  useEffect(() => { load(); }, [load]);

  const filtered = tests.filter(t => {
    if (tab === 'requested') return t.status === 'REQUESTED';
    if (tab === 'progress')  return t.status === 'IN_PROGRESS';
    if (tab === 'completed') return t.status === 'COMPLETED';
    return true;
  });

  const viewTest = t => openModal(`Lab Test: ${t.testType}`,
    <div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:16}}>
        {[['Patient',t.patient?.fullName||'—'],['Requested By',t.doctor?.fullName||'—'],
          ['Test Type',t.testType||'—'],['Priority',t.priority||'Normal'],
          ['Status',t.status],['Request Date',t.requestDate||'—'],
          ['Result Date',t.resultDate||'—'],['Test ID',`#${t.id}`],
        ].map(([k,v])=>(
          <div key={k} style={{background:'var(--bg3)',borderRadius:10,padding:12}}>
            <div style={{fontSize:10,color:'var(--text3)'}}>{k.toUpperCase()}</div>
            <div style={{fontWeight:600,marginTop:2}}>{v}</div>
          </div>
        ))}
      </div>
      {t.result && <div style={{background:'var(--bg3)',borderRadius:10,padding:14}}>
        <div style={{fontSize:10,color:'var(--text3)',marginBottom:6}}>TEST RESULT</div>
        <div style={{fontSize:13,lineHeight:1.6}}>{t.result}</div>
      </div>}
      {t.notes && <div style={{background:'var(--bg3)',borderRadius:10,padding:14,marginTop:12}}>
        <div style={{fontSize:10,color:'var(--text3)',marginBottom:6}}>NOTES</div>
        <div style={{fontSize:13}}>{t.notes}</div>
      </div>}
    </div>,
    isLabStaff && t.status !== 'COMPLETED' ? (
      <>
        <button className="btn btn-outline" onClick={closeModal}>Close</button>
        <button className="btn btn-primary" onClick={() => enterResult(t)}>📥 Enter Result</button>
      </>
    ) : null
  );

  const enterResult = t => {
    let result = '', notes = '';
    openModal(`Enter Result: ${t.testType}`,
      <div className="form-grid">
        <div className="form-group">
          <label>Test Result *</label>
          <textarea rows={4} placeholder="Enter detailed test results…" onChange={e=>{ result=e.target.value; }}/>
        </div>
        <div className="form-group">
          <label>Notes / Observations</label>
          <textarea rows={2} placeholder="Additional notes…" onChange={e=>{ notes=e.target.value; }}/>
        </div>
      </div>,
      <>
        <button className="btn btn-outline" onClick={closeModal}>Cancel</button>
        <button className="btn btn-primary" onClick={async()=>{
          if (!result) { showToast('Result is required','error'); return; }
          try {
            await LabAPI.uploadResult(t.id, { result, notes, status:'COMPLETED', resultDate:new Date().toISOString().split('T')[0] });
            closeModal(); showToast('Result uploaded!','success'); load();
          } catch(e){ showToast(e.response?.data?.error||'Failed','error'); }
        }}>✅ Submit Result</button>
      </>
    );
  };

  const requestTest = () => {
    const f = { patientId:'', doctorId:'', testType:'CBC', priority:'Normal', notes:'' };
    const set = (k,v) => { f[k]=v; };
    openModal('Request Lab Test',
      <div className="form-grid form-grid-2">
        <div className="form-group"><label>Patient *</label>
          <select onChange={e=>set('patientId',e.target.value)}>
            <option value="">Select patient…</option>
            {patients.map(p=><option key={p.id} value={p.id}>{p.fullName}</option>)}
          </select>
        </div>
        <div className="form-group"><label>Requesting Doctor *</label>
          <select onChange={e=>set('doctorId',e.target.value)}>
            <option value="">Select doctor…</option>
            {doctors.map(d=><option key={d.id} value={d.id}>{d.fullName}</option>)}
          </select>
        </div>
        <div className="form-group"><label>Test Type *</label>
          <select onChange={e=>set('testType',e.target.value)}>
            {TEST_TYPES.map(t=><option key={t}>{t}</option>)}
          </select>
        </div>
        <div className="form-group"><label>Priority</label>
          <select onChange={e=>set('priority',e.target.value)}>
            <option>Normal</option><option>Urgent</option><option>STAT</option>
          </select>
        </div>
        <div className="form-group" style={{gridColumn:'1/-1'}}><label>Notes</label>
          <textarea rows={2} placeholder="Clinical notes…" onChange={e=>set('notes',e.target.value)}/>
        </div>
      </div>,
      <>
        <button className="btn btn-outline" onClick={closeModal}>Cancel</button>
        <button className="btn btn-primary" onClick={async()=>{
          if (!f.patientId||!f.doctorId) { showToast('Patient & doctor required','error'); return; }
          try {
            await LabAPI.create({
              patient:{id:parseInt(f.patientId)}, doctor:{id:parseInt(f.doctorId)},
              testType:f.testType, priority:f.priority, notes:f.notes,
              status:'REQUESTED', requestDate:new Date().toISOString().split('T')[0]
            });
            closeModal(); showToast('Lab test requested!','success'); load();
          } catch(e){ showToast(e.response?.data?.error||'Failed','error'); }
        }}>🔬 Request Test</button>
      </>
    );
  };

  return (
    <div>
      {/* Stats */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:16,marginBottom:24}}>
        {[
          ['Total Tests', tests.length, '#3b82f6'],
          ['Requested', tests.filter(t=>t.status==='REQUESTED').length, '#f59e0b'],
          ['In Progress', tests.filter(t=>t.status==='IN_PROGRESS').length, '#8b5cf6'],
          ['Completed', tests.filter(t=>t.status==='COMPLETED').length, '#22c55e'],
        ].map(([label,val,color])=>(
          <div key={label} className="stat-card">
            <div className="stat-value" style={{color}}>{val}</div>
            <div className="stat-label">{label}</div>
          </div>
        ))}
      </div>

      <div style={{display:'flex',gap:8,marginBottom:20,alignItems:'center'}}>
        {['all','requested','progress','completed'].map(t=>(
          <button key={t} onClick={()=>setTab(t)}
            className={`btn ${tab===t?'btn-primary':'btn-outline'} btn-sm`}
            style={{textTransform:'capitalize'}}>
            {t==='all'?'All':t==='progress'?'In Progress':t.charAt(0).toUpperCase()+t.slice(1)}
          </button>
        ))}
        <div style={{marginLeft:'auto',display:'flex',gap:8}}>
          <input style={{width:200}} placeholder="Search tests…" value={search} onChange={e=>setSearch(e.target.value)}/>
          {(isDoctor||user?.role==='ADMIN') &&
            <button className="btn btn-primary" onClick={requestTest}>+ Request Test</button>}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">🔬 Lab Tests ({filtered.length})</div>
        </div>
        {loading
          ? <div style={{padding:40,textAlign:'center',color:'var(--text3)'}}>⏳ Loading…</div>
          : <div className="table-wrap">
              <table>
                <thead><tr><th>Test #</th><th>Patient</th><th>Test Type</th><th>Requested By</th><th>Priority</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {filtered.map(t=>(
                    <tr key={t.id}>
                      <td style={{fontFamily:'monospace',fontWeight:600,color:'var(--primary-light)'}}>{t.id}</td>
                      <td style={{fontWeight:600}}>{t.patient?.fullName||'—'}</td>
                      <td>{t.testType}</td>
                      <td style={{fontSize:13,color:'var(--text3)'}}>{t.doctor?.fullName||'—'}</td>
                      <td>
                        <span style={{padding:'3px 10px',borderRadius:20,fontSize:11,fontWeight:600,
                          background:t.priority==='STAT'?'#ef444422':t.priority==='Urgent'?'#f59e0b22':'var(--bg3)',
                          color:t.priority==='STAT'?'#f87171':t.priority==='Urgent'?'#fbbf24':'var(--text3)'}}>
                          {t.priority||'Normal'}
                        </span>
                      </td>
                      <td style={{fontSize:12}}>{t.requestDate||'—'}</td>
                      <td><span style={{padding:'3px 10px',borderRadius:20,fontSize:11,fontWeight:600,
                        background:`${statusColor(t.status)}22`,color:statusColor(t.status)}}>
                        {t.status?.replace('_',' ')}
                      </span></td>
                      <td><div className="flex gap-10">
                        <button className="btn btn-outline btn-sm" onClick={()=>viewTest(t)}>View</button>
                        {isLabStaff && t.status!=='COMPLETED' &&
                          <button className="btn btn-primary btn-sm" onClick={()=>enterResult(t)}>Result</button>}
                      </div></td>
                    </tr>
                  ))}
                  {filtered.length===0&&<tr><td colSpan={8} style={{textAlign:'center',padding:40,color:'var(--text3)'}}>No lab tests found</td></tr>}
                </tbody>
              </table>
            </div>
        }
      </div>
    </div>
  );
}
