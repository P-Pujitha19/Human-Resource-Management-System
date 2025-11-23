import React, { useState } from 'react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function RegisterOrg({ onRegistered }) {
  const [form, setForm] = useState({ orgName: '', adminName: '', email: '', password: '' });
  const nav = useNavigate();

  async function submit(e) {
    e.preventDefault();
    try {
      const r = await api.post('/auth/register', form);
      localStorage.setItem('token', r.data.token);
      if (onRegistered) onRegistered(r.data.user);
      nav('/employees');
    } catch (err) {
      alert(err.response?.data?.message || 'Register failed');
    }
  }

  return (
    <form onSubmit={submit}>
      <h2>Create organisation</h2>
      <input placeholder="Organisation name" value={form.orgName} onChange={e => setForm({ ...form, orgName: e.target.value })} />
      <input placeholder="Admin name" value={form.adminName} onChange={e => setForm({ ...form, adminName: e.target.value })} />
      <input placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
      <input placeholder="Password" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
      <button>Create</button>
    </form>
  );
}
