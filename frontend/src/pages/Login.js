import React, { useState } from 'react';
import { AuthAPI } from '../services/api';

const DEMO_CREDS = [
  { role: 'Admin',        icon: '👑', user: 'admin',       pass: 'Admin@123', color: '#ef4444' },
  { role: 'Doctor',       icon: '👨‍⚕️', user: 'dr.chen',    pass: 'Admin@123', color: '#3b82f6' },
  { role: 'Receptionist', icon: '💁', user: 'receptionist',pass: 'Admin@123', color: '#14b8a6' },
  { role: 'Pharmacist',   icon: '💊', user: 'pharmacist',  pass: 'Admin@123', color: '#8b5cf6' },
  { role: 'Billing',      icon: '💳', user: 'billing',     pass: 'Admin@123', color: '#f59e0b' },
  { role: 'Lab Staff',    icon: '🔬', user: 'lab',         pass: 'Admin@123', color: '#22c55e' },
];

export default function Login({ onLogin }) {
  const [form, setForm] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const res = await AuthAPI.login(form);
      localStorage.setItem('medcore_token', res.data.token);
      localStorage.setItem('medcore_user', JSON.stringify({
        username: res.data.username,
        fullName: res.data.fullName,
        role: res.data.role,
        email: res.data.email,
      }));
      onLogin(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Check your credentials.');
    } finally { setLoading(false); }
  };

  const fillCreds = (u, p) => setForm({ username: u, password: p });

  return (
    <div style={{minHeight:'100vh',display:'flex',background:'var(--bg)',overflow:'hidden'}}>
      {/* Left panel */}
      <div style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',
        padding:40,borderRight:'1px solid var(--border)',background:'var(--bg2)',position:'relative',overflow:'hidden'}}>
        <div style={{position:'absolute',top:-80,left:-80,width:300,height:300,borderRadius:'50%',
          background:'radial-gradient(circle,rgba(20,184,166,0.08),transparent 70%)'}}/>
        <div style={{position:'absolute',bottom:-60,right:-60,width:250,height:250,borderRadius:'50%',
          background:'radial-gradient(circle,rgba(59,130,246,0.06),transparent 70%)'}}/>
        <div style={{zIndex:1,maxWidth:380,width:'100%'}}>
          <div style={{fontSize:52,marginBottom:16,textAlign:'center'}}>🏥</div>
          <div style={{fontSize:30,fontWeight:800,color:'var(--primary-light)',textAlign:'center',marginBottom:6}}>MedCore ERP</div>
          <div style={{color:'var(--text3)',textAlign:'center',fontSize:14,marginBottom:40}}>Comprehensive Hospital Management System</div>

          <div style={{marginBottom:16}}>
            <div style={{fontSize:12,color:'var(--text3)',marginBottom:12,textTransform:'uppercase',letterSpacing:'0.8px',fontWeight:600}}>
              Quick Login — Select Role
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
              {DEMO_CREDS.map(d => (
                <button key={d.role} onClick={() => fillCreds(d.user, d.pass)}
                  style={{display:'flex',alignItems:'center',gap:8,padding:'9px 12px',borderRadius:10,
                    border:`1px solid ${d.color}33`,background:`${d.color}0d`,cursor:'pointer',
                    transition:'all .2s',fontSize:12,fontWeight:600,color:d.color}}>
                  <span style={{fontSize:16}}>{d.icon}</span>
                  {d.role}
                </button>
              ))}
            </div>
          </div>

          <div style={{background:'var(--bg3)',borderRadius:10,padding:14,fontSize:12,color:'var(--text3)',textAlign:'center'}}>
            All demo accounts use password: <strong style={{color:'var(--text)'}}>Admin@123</strong>
          </div>
        </div>
      </div>

      {/* Right panel - form */}
      <div style={{width:440,display:'flex',alignItems:'center',justifyContent:'center',padding:40}}>
        <div style={{width:'100%',maxWidth:380}}>
          <div style={{fontWeight:700,fontSize:24,marginBottom:6}}>Welcome Back</div>
          <div style={{color:'var(--text3)',fontSize:14,marginBottom:30}}>Sign in to your account</div>

          {error && (
            <div style={{background:'#ef444418',border:'1px solid #ef444444',borderRadius:10,
              padding:'11px 14px',color:'#f87171',fontSize:13,marginBottom:18,display:'flex',gap:8,alignItems:'center'}}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={submit}>
            <div className="form-group" style={{marginBottom:16}}>
              <label>Username</label>
              <input name="username" value={form.username} onChange={handle}
                placeholder="Enter username" required autoFocus style={{fontSize:15,padding:'12px 14px'}}/>
            </div>
            <div className="form-group" style={{marginBottom:28}}>
              <label>Password</label>
              <input name="password" type="password" value={form.password} onChange={handle}
                placeholder="••••••••" required style={{fontSize:15,padding:'12px 14px'}}/>
            </div>
            <button className="btn btn-primary" type="submit" disabled={loading}
              style={{width:'100%',padding:'13px',fontSize:15,fontWeight:700,borderRadius:12}}>
              {loading ? '⏳ Signing in...' : '🔐 Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
