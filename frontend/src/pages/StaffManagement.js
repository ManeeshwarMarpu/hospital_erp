import React, { useState, useContext, useEffect, useCallback } from 'react';
import { AppContext } from '../App';
import { UserAPI } from '../services/api';

const ROLES = ['ADMIN','DOCTOR','RECEPTIONIST','PHARMACIST','BILLING_STAFF','LAB_STAFF'];
const ROLE_COLORS = {
  ADMIN:'#ef4444', DOCTOR:'#3b82f6', RECEPTIONIST:'#14b8a6',
  PHARMACIST:'#8b5cf6', BILLING_STAFF:'#f59e0b', LAB_STAFF:'#22c55e'
};
const ROLE_ICONS = {
  ADMIN:'👑', DOCTOR:'👨‍⚕️', RECEPTIONIST:'💁', PHARMACIST:'💊', BILLING_STAFF:'💳', LAB_STAFF:'🔬'
};

export default function StaffManagement() {
  const { showToast, openModal, closeModal } = useContext(AppContext);
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [roleFilter, setRole] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (roleFilter) params.role = roleFilter;
      const r = await UserAPI.getAll(params);
      setUsers(Array.isArray(r.data) ? r.data : []);
    } catch { showToast('Failed to load staff', 'error'); }
    finally { setLoading(false); }
  }, [search, roleFilter]);

  useEffect(() => { load(); }, [load]);

  const addStaff = () => {
    const f = { username:'', password:'', fullName:'', email:'', role:'DOCTOR' };
    const set = (k,v) => { f[k]=v; };
    openModal('Add Staff Member',
      <div className="form-grid form-grid-2">
        <div className="form-group"><label>Full Name *</label><input placeholder="Dr. John Doe" onChange={e=>set('fullName',e.target.value)}/></div>
        <div className="form-group"><label>Username *</label><input placeholder="john.doe" onChange={e=>set('username',e.target.value)}/></div>
        <div className="form-group"><label>Email</label><input placeholder="email@hospital.com" onChange={e=>set('email',e.target.value)}/></div>
        <div className="form-group"><label>Role *</label>
          <select onChange={e=>set('role',e.target.value)}>
            {ROLES.map(r=><option key={r} value={r}>{r.replace('_',' ')}</option>)}
          </select>
        </div>
        <div className="form-group" style={{gridColumn:'1/-1'}}><label>Password *</label>
          <input type="password" placeholder="Min 8 characters" onChange={e=>set('password',e.target.value)}/>
        </div>
      </div>,
      <>
        <button className="btn btn-outline" onClick={closeModal}>Cancel</button>
        <button className="btn btn-primary" onClick={async () => {
          if (!f.fullName || !f.username || !f.password) { showToast('All required fields must be filled','error'); return; }
          try {
            await UserAPI.create(f);
            closeModal(); showToast(`${f.fullName} added!`,'success'); load();
          } catch(e) { showToast(e.response?.data?.error||'Failed to add staff','error'); }
        }}>💾 Create Account</button>
      </>
    );
  };

  const toggleUser = async (u) => {
    try {
      await UserAPI.toggle(u.id);
      showToast(`Account ${u.enabled === false ? 'enabled' : 'disabled'}`,'success');
      load();
    } catch { showToast('Failed to update status','error'); }
  };

  const viewUser = u => openModal(`Staff: ${u.fullName}`,
    <div style={{textAlign:'center',marginBottom:20}}>
      <div style={{fontSize:52,marginBottom:8}}>{ROLE_ICONS[u.role]||'👤'}</div>
      <div style={{fontSize:18,fontWeight:700}}>{u.fullName}</div>
      <span style={{padding:'4px 14px',borderRadius:20,fontSize:12,fontWeight:600,
        background:`${ROLE_COLORS[u.role]||'#888'}22`,color:ROLE_COLORS[u.role]||'#888'}}>
        {u.role?.replace('_',' ')}
      </span>
      <div className="form-grid form-grid-2" style={{marginTop:20,textAlign:'left'}}>
        {[['Username',u.username],['Email',u.email||'—'],
          ['Status',u.isActive===false || u.enabled===false?'Disabled':'Active'],
          ['Created',u.createdAt?new Date(u.createdAt).toLocaleDateString():'—'],
        ].map(([k,v])=>(
          <div key={k} style={{background:'var(--bg3)',borderRadius:10,padding:12}}>
            <div style={{fontSize:10,color:'var(--text3)'}}>{k.toUpperCase()}</div>
            <div style={{fontWeight:600,marginTop:2}}>{v}</div>
          </div>
        ))}
      </div>
    </div>
  );

  const byRole = {};
  ROLES.forEach(r => { byRole[r] = users.filter(u => u.role === r); });

  return (
    <div>
      {/* Summary cards */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(6,1fr)',gap:12,marginBottom:24}}>
        {ROLES.map(r => (
          <div key={r} style={{background:'var(--card)',border:`1px solid ${ROLE_COLORS[r]}33`,
            borderRadius:12,padding:'14px 12px',textAlign:'center',cursor:'pointer'}}
            onClick={() => setRole(roleFilter === r ? '' : r)}>
            <div style={{fontSize:24}}>{ROLE_ICONS[r]}</div>
            <div style={{fontSize:20,fontWeight:700,color:ROLE_COLORS[r],marginTop:4}}>{byRole[r].length}</div>
            <div style={{fontSize:10,color:'var(--text3)',marginTop:2}}>{r.replace('_',' ')}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">👥 Staff Directory ({users.length})</div>
          <div className="flex gap-10">
            <input style={{width:200}} placeholder="Search staff…" value={search} onChange={e=>setSearch(e.target.value)}/>
            <select style={{width:160}} value={roleFilter} onChange={e=>setRole(e.target.value)}>
              <option value="">All Roles</option>
              {ROLES.map(r=><option key={r} value={r}>{r.replace('_',' ')}</option>)}
            </select>
            <button className="btn btn-primary" onClick={addStaff}>+ Add Staff</button>
          </div>
        </div>
        {loading
          ? <div style={{padding:40,textAlign:'center',color:'var(--text3)'}}>⏳ Loading…</div>
          : <div className="table-wrap">
              <table>
                <thead><tr><th>Staff Member</th><th>Username</th><th>Role</th><th>Email</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id}>
                      <td>
                        <div className="flex items-center gap-10">
                          <div style={{width:36,height:36,borderRadius:10,
                            background:`${ROLE_COLORS[u.role]||'#888'}22`,
                            display:'flex',alignItems:'center',justifyContent:'center',fontSize:18}}>
                            {ROLE_ICONS[u.role]||'👤'}
                          </div>
                          <span style={{fontWeight:600}}>{u.fullName}</span>
                        </div>
                      </td>
                      <td style={{color:'var(--text3)',fontFamily:'monospace',fontSize:13}}>{u.username}</td>
                      <td>
                        <span style={{padding:'3px 10px',borderRadius:20,fontSize:11,fontWeight:600,
                          background:`${ROLE_COLORS[u.role]||'#888'}22`,color:ROLE_COLORS[u.role]||'#888'}}>
                          {u.role?.replace('_',' ')}
                        </span>
                      </td>
                      <td style={{fontSize:13,color:'var(--text3)'}}>{u.email||'—'}</td>
                      <td>
                        <span className={`badge ${u.isActive===false || u.enabled===false?'inactive':'active'}`}>
                          {u.isActive===false || u.enabled===false?'Disabled':'Active'}
                        </span>
                      </td>
                      <td>
                        <div className="flex gap-10">
                          <button className="btn btn-outline btn-sm" onClick={()=>viewUser(u)}>View</button>
                          <button className={`btn btn-sm ${u.isActive===false || u.enabled===false?'btn-primary':'btn-danger'}`}
                            onClick={()=>toggleUser(u)}>
                            {u.isActive===false || u.enabled===false?'Enable':'Disable'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {users.length===0 && (
                    <tr><td colSpan={6} style={{textAlign:'center',padding:40,color:'var(--text3)'}}>
                      No staff found
                    </td></tr>
                  )}
                </tbody>
              </table>
            </div>
        }
      </div>
    </div>
  );
}
