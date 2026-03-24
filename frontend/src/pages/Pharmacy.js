import React, { useState, useContext, useEffect, useCallback } from 'react';
import { AppContext } from '../App';
import { MedicineAPI, PrescriptionAPI, PatientAPI, DoctorAPI } from '../services/api';

export default function Pharmacy() {
  const { showToast, openModal, closeModal } = useContext(AppContext);

  const [meds, setMeds] = useState([]);
  const [rxList, setRxList] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [stats, setStats] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const toArray = (data) => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.content)) return data.content;
    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data?.items)) return data.items;
    if (Array.isArray(data?.prescriptions)) return data.prescriptions;
    if (Array.isArray(data?.medicines)) return data.medicines;
    if (Array.isArray(data?.patients)) return data.patients;
    if (Array.isArray(data?.doctors)) return data.doctors;
    return [];
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = search ? { search } : {};

      const [mRes, rRes, pRes, dRes, sRes] = await Promise.all([
        MedicineAPI.getAll(params),
        PrescriptionAPI.getAll(),
        PatientAPI.getAll(),
        DoctorAPI.getAll(),
        MedicineAPI.stats(),
      ]);

      const medicines = toArray(mRes.data);
      const prescriptions = toArray(rRes.data);
      const patientList = toArray(pRes.data);
      const doctorList = toArray(dRes.data);

      setMeds(medicines);
      setRxList(prescriptions);
      setPatients(patientList);
      setDoctors(doctorList);
      setStats(sRes.data || {});
    } catch (e) {
      console.error('Pharmacy load failed:', e?.response?.data || e);
      showToast('Failed to load pharmacy', 'error');
      setMeds([]);
      setRxList([]);
      setPatients([]);
      setDoctors([]);
      setStats({});
    } finally {
      setLoading(false);
    }
  }, [search, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const updateStock = async (med) => {
    let qty = med.stockQuantity ?? 0;
    let notes = '';

    openModal(
      `Update Stock — ${med.name}`,
      <div className="form-grid form-grid-2">
        <div className="form-group">
          <label>Current Stock</label>
          <input
            style={{ color: 'var(--text3)' }}
            readOnly
            value={med.stockQuantity ?? 0}
          />
        </div>

        <div className="form-group">
          <label>New Quantity *</label>
          <input
            type="number"
            defaultValue={med.stockQuantity ?? 0}
            onChange={(e) => {
              qty = parseInt(e.target.value, 10) || 0;
            }}
          />
        </div>

        <div className="form-group" style={{ gridColumn: '1/-1' }}>
          <label>Notes</label>
          <input
            placeholder="Reason for update"
            onChange={(e) => {
              notes = e.target.value;
            }}
          />
        </div>
      </div>,
      <>
        <button className="btn btn-outline" onClick={closeModal}>
          Cancel
        </button>
        <button
          className="btn btn-primary"
          onClick={async () => {
            try {
              await MedicineAPI.updateStock(med.id, {
                quantity: qty,
                notes: notes || 'Manual update',
              });
              closeModal();
              showToast('Stock updated!', 'success');
              load();
            } catch (e) {
              showToast(e?.response?.data?.error || 'Update failed', 'error');
            }
          }}
        >
          📦 Update Stock
        </button>
      </>
    );
  };

  const addMed = () => {
    const f = {
      name: '',
      genericName: '',
      category: 'Antibiotic',
      manufacturer: '',
      unit: 'tabs',
      unitPrice: 0,
      stockQuantity: 0,
      minimumStock: 50,
      batchNumber: '',
      location: '',
      description: '',
      expiryDate: '',
    };

    const set = (k, v) => {
      f[k] = v;
    };

    openModal(
      'Add Medicine',
      <div className="form-grid form-grid-2">
        <div className="form-group">
          <label>Medicine Name *</label>
          <input
            placeholder="Amoxicillin 500mg"
            onChange={(e) => set('name', e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Generic Name</label>
          <input onChange={(e) => set('genericName', e.target.value)} />
        </div>

        <div className="form-group">
          <label>Category</label>
          <select onChange={(e) => set('category', e.target.value)}>
            {[
              'Antibiotic',
              'Antidiabetic',
              'Antihypertensive',
              'NSAID',
              'Statin',
              'PPI',
              'Antihistamine',
              'Bronchodilator',
              'ARB',
              'Other',
            ].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Manufacturer</label>
          <input onChange={(e) => set('manufacturer', e.target.value)} />
        </div>

        <div className="form-group">
          <label>Unit</label>
          <select onChange={(e) => set('unit', e.target.value)}>
            {['tabs', 'caps', 'units', 'bottles', 'vials', 'syringes'].map((u) => (
              <option key={u}>{u}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Unit Price ($)</label>
          <input
            type="number"
            defaultValue={0}
            onChange={(e) => set('unitPrice', parseFloat(e.target.value) || 0)}
          />
        </div>

        <div className="form-group">
          <label>Stock Quantity</label>
          <input
            type="number"
            defaultValue={0}
            onChange={(e) => set('stockQuantity', parseInt(e.target.value, 10) || 0)}
          />
        </div>

        <div className="form-group">
          <label>Minimum Stock</label>
          <input
            type="number"
            defaultValue={50}
            onChange={(e) => set('minimumStock', parseInt(e.target.value, 10) || 50)}
          />
        </div>

        <div className="form-group">
          <label>Batch Number</label>
          <input onChange={(e) => set('batchNumber', e.target.value)} />
        </div>

        <div className="form-group">
          <label>Expiry Date</label>
          <input type="date" onChange={(e) => set('expiryDate', e.target.value)} />
        </div>

        <div className="form-group">
          <label>Location</label>
          <input
            placeholder="Shelf A1"
            onChange={(e) => set('location', e.target.value)}
          />
        </div>
      </div>,
      <>
        <button className="btn btn-outline" onClick={closeModal}>
          Cancel
        </button>
        <button
          className="btn btn-primary"
          onClick={async () => {
            if (!f.name) {
              showToast('Medicine name required', 'error');
              return;
            }

            try {
              await MedicineAPI.create(f);
              closeModal();
              showToast(`${f.name} added!`, 'success');
              load();
            } catch (e) {
              showToast(e?.response?.data?.error || 'Save failed', 'error');
            }
          }}
        >
          💊 Add Medicine
        </button>
      </>
    );
  };

  const addRx = () => {
    const f = { patientId: '', doctorId: '', notes: '' };
    const set = (k, v) => {
      f[k] = v;
    };

    openModal(
      'New Prescription',
      <div className="form-grid form-grid-2">
        <div className="form-group">
          <label>Patient *</label>
          <select onChange={(e) => set('patientId', e.target.value)}>
            <option value="">Select patient…</option>
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.fullName}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Doctor *</label>
          <select onChange={(e) => set('doctorId', e.target.value)}>
            <option value="">Select doctor…</option>
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.fullName}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group" style={{ gridColumn: '1/-1' }}>
          <label>Notes / Instructions</label>
          <textarea
            rows={3}
            placeholder="Medicines, dosage, frequency…"
            onChange={(e) => set('notes', e.target.value)}
          />
        </div>
      </div>,
      <>
        <button className="btn btn-outline" onClick={closeModal}>
          Cancel
        </button>
        <button
          className="btn btn-primary"
          onClick={async () => {
            if (!f.patientId || !f.doctorId) {
              showToast('Select patient and doctor', 'error');
              return;
            }

            try {
              await PrescriptionAPI.create(f);
              closeModal();
              showToast('Prescription issued!', 'success');
              load();
            } catch (e) {
              showToast(e?.response?.data?.error || 'Failed', 'error');
            }
          }}
        >
          📋 Issue Rx
        </button>
      </>
    );
  };

  const dispenseRx = async (id) => {
    try {
      await PrescriptionAPI.dispense(id);
      showToast('Prescription dispensed', 'success');
      load();
    } catch (e) {
      showToast(e?.response?.data?.error || 'Failed', 'error');
    }
  };

  const totalMeds =
    stats?.total ??
    stats?.totalMedicines ??
    stats?.medicineCount ??
    meds.length;

  const lowStock =
    stats?.lowStock ??
    stats?.lowStockCount ??
    meds.filter((m) => m.status === 'Low').length;

  const outOfStock =
    stats?.outOfStock ??
    stats?.outOfStockCount ??
    meds.filter((m) => m.status === 'OutOfStock').length;

  const inStock =
    stats?.inStock ??
    stats?.inStockCount ??
    Math.max(0, totalMeds - lowStock - outOfStock);

  return (
    <div>
      <div className="stats-grid">
        {[
          { l: 'Total Medicines', v: totalMeds, c: 'var(--primary-light)', i: '💊' },
          { l: 'In Stock', v: inStock, c: 'var(--success)', i: '✅' },
          { l: 'Low Stock', v: lowStock, c: 'var(--accent)', i: '⚠️' },
          { l: 'Out of Stock', v: outOfStock, c: 'var(--danger)', i: '🚫' },
        ].map((s) => (
          <div key={s.l} className="stat-card">
            <div className="stat-icon">{s.i}</div>
            <div className="stat-value" style={{ color: s.c }}>
              {s.v}
            </div>
            <div className="stat-label">{s.l}</div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div className="card-title">💊 Medicine Inventory ({meds.length})</div>
            <div className="flex gap-10">
              <input
                style={{ width: 160 }}
                placeholder="Search…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button className="btn btn-primary btn-sm" onClick={addMed}>
                + Add
              </button>
            </div>
          </div>

          {loading ? (
            <div style={{ padding: 30, textAlign: 'center', color: 'var(--text3)' }}>
              ⏳ Loading…
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Medicine</th>
                    <th>Category</th>
                    <th>Stock</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {meds.map((m) => {
                    const cls =
                      m.status === 'InStock' ? 'high' : m.status === 'Low' ? 'medium' : 'low';

                    const pct =
                      m.minimumStock > 0
                        ? Math.min(
                            100,
                            Math.round((m.stockQuantity / Math.max(m.minimumStock * 3, 1)) * 100)
                          )
                        : 0;

                    return (
                      <tr key={m.id}>
                        <td>
                          <div style={{ fontWeight: 600, fontSize: 13 }}>{m.name}</div>
                          <div style={{ fontSize: 11, color: 'var(--text3)' }}>
                            {m.medicineCode}
                          </div>
                        </td>

                        <td style={{ fontSize: 12, color: 'var(--text3)' }}>{m.category}</td>

                        <td>
                          <div style={{ fontWeight: 600 }}>
                            {m.stockQuantity}{' '}
                            <span style={{ fontSize: 11, color: 'var(--text3)' }}>{m.unit}</span>
                          </div>
                          <div className="stock-bar" style={{ marginTop: 4 }}>
                            <div className="stock-level">
                              <div className={`stock-fill ${cls}`} style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        </td>

                        <td>
                          <span
                            className={`badge ${
                              m.status === 'InStock'
                                ? 'active'
                                : m.status === 'Low'
                                ? 'pending'
                                : 'inactive'
                            }`}
                          >
                            {m.status === 'InStock'
                              ? 'In Stock'
                              : m.status === 'Low'
                              ? 'Low'
                              : 'Out of Stock'}
                          </span>
                        </td>

                        <td>
                          <button
                            className="btn btn-outline btn-sm"
                            onClick={() => updateStock(m)}
                          >
                            Stock
                          </button>
                        </td>
                      </tr>
                    );
                  })}

                  {meds.length === 0 && (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', padding: 30, color: 'var(--text3)' }}>
                        No medicines found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">📋 Prescriptions ({rxList.length})</div>
            <button className="btn btn-primary btn-sm" onClick={addRx}>
              + New Rx
            </button>
          </div>

          {loading ? (
            <div style={{ padding: 30, textAlign: 'center', color: 'var(--text3)' }}>
              ⏳ Loading…
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Rx #</th>
                    <th>Patient</th>
                    <th>Doctor</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {rxList.map((rx) => (
                    <tr key={rx.id}>
                      <td style={{ fontWeight: 700, color: 'var(--primary-light)', fontSize: 12 }}>
                        {rx.rxNumber}
                      </td>
                      <td style={{ fontSize: 13 }}>{rx.patient?.fullName}</td>
                      <td style={{ color: 'var(--text3)', fontSize: 12 }}>
                        {rx.doctor?.fullName}
                      </td>
                      <td style={{ fontSize: 11 }}>{rx.prescriptionDate}</td>
                      <td>
                        <span
                          className={`badge ${
                            rx.status === 'Dispensed'
                              ? 'active'
                              : rx.status === 'Pending'
                              ? 'pending'
                              : 'inactive'
                          }`}
                        >
                          {rx.status}
                        </span>
                      </td>
                      <td>
                        {rx.status === 'Pending' && (
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => dispenseRx(rx.id)}
                          >
                            Dispense
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}

                  {rxList.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', padding: 30, color: 'var(--text3)' }}>
                        No prescriptions
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}