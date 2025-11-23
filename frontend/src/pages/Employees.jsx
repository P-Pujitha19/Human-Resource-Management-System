import React, { useEffect, useState } from 'react';
import api from '../services/api';
import EmployeeForm from '../components/EmployeeForm';

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [editing, setEditing] = useState(null);

  async function load() {
    const r = await api.get('/employees');
    setEmployees(r.data);
  }

  useEffect(() => { load(); }, []);

  async function remove(id) {
    if (!window.confirm('Delete employee?')) return;
    await api.delete(`/employees/${id}`);
    load();
  }

  return (
    <div>
      <h2>Employees</h2>
      <EmployeeForm onSaved={load} editing={editing} onCancel={() => setEditing(null)} />
      <ul>
        {employees.map(e => (
          <li key={e.id}>
            {e.first_name} {e.last_name} — {e.email}
            <button onClick={() => setEditing(e)}>Edit</button>
            <button onClick={() => remove(e.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
