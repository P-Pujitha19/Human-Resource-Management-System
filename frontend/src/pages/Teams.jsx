import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function Teams() {
  const [teams, setTeams] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [newTeamName, setNewTeamName] = useState('');

  async function load() {
    const t = await api.get('/teams'); setTeams(t.data);
    const e = await api.get('/employees'); setEmployees(e.data);
  }
  useEffect(() => { load(); }, []);

  async function createTeam() {
    if (!newTeamName) return;
    await api.post('/teams', { name: newTeamName });
    setNewTeamName('');
    load();
  }

  async function assign(teamId, empId) {
    await api.post(`/teams/${teamId}/assign`, { employeeIds: [empId] });
    load();
  }

  async function unassign(teamId, empId) {
    await api.post(`/teams/${teamId}/unassign`, { employeeId: empId });
    load();
  }

  return (
    <div>
      <h2>Teams</h2>
      <input value={newTeamName} onChange={e => setNewTeamName(e.target.value)} placeholder="New team name" />
      <button onClick={createTeam}>Create Team</button>

      {teams.map(t => (
        <div key={t.id} style={{ border: '1px solid #ddd', padding: 8, margin: 8 }}>
          <h3>{t.name}</h3>
          <div>Members: {(t.Employees || []).length}</div>
          <div>
            <select onChange={e => assign(t.id, Number(e.target.value))} defaultValue="">
              <option value="">Assign employee...</option>
              {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.first_name} {emp.last_name}</option>)}
            </select>
          </div>

          <ul>
            {(t.Employees || []).map(m => (
              <li key={m.id}>
                {m.first_name} {m.last_name} <button onClick={() => unassign(t.id, m.id)}>Unassign</button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
