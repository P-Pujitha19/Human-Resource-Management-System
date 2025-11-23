import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function EmployeeForm({ onSaved, editing, onCancel }) {
  const [form, setForm] = useState({ first_name: '', last_name: '', email: '', phone: '' });

  useEffect(() => {
    if (editing) setForm(editing);
    else setForm({ first_name: '', last_name: '', email: '', phone: '' });
  }, [editing]);

  async function submit(e) {
    e.preventDefault();
    try {
      if (editing) await api.put(`/employees/${editing.id}`, form);
      else await api.post('/employees', form);
      if (onSaved) onSaved();
      if (onCancel) onCancel();
    } catch (err) {
      alert(err.response?.data?.message || 'Save failed');
    }
  }

  return (
    <form onSubmit={submit}>
      <input placeholder="First name" value={form.first_name} onChange={e => setForm({ ...form, first_name: e.target.value })} />
      <input placeholder="Last name" value={form.last_name} onChange={e => setForm({ ...form, last_name: e.target.value })} />
      <input placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
      <input placeholder="Phone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
      <button>{editing ? 'Update' : 'Create'}</button>
      {editing && <button type="button" onClick={onCancel}>Cancel</button>}
    </form>
  );
}
