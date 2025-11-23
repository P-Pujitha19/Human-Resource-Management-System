const express = require('express');
const auth = require('../middlewares/auth');
const Team = require('../models/Team');
const Employee = require('../models/Employee');
const EmployeeTeam = require('../models/EmployeeTeam');
const writeLog = require('../utils/logger');

const router = express.Router();
router.use(auth);

// list teams with members
router.get('/', async (req, res) => {
  const orgId = req.user.organisation_id;
  const teams = await Team.findAll({ where: { organisation_id: orgId }});
  const teamIds = teams.map(t => t.id);
  const joins = teamIds.length
    ? await EmployeeTeam.sequelize.query(
        `SELECT et.team_id, e.id, e.first_name, e.last_name, e.email, e.phone FROM employee_teams et JOIN employees e ON et.employee_id = e.id WHERE et.team_id IN (${teamIds.join(',')})`,
        { type: EmployeeTeam.sequelize.QueryTypes.SELECT }
      )
    : [];
  const grouped = {};
  (joins || []).forEach(r => {
    grouped[r.team_id] = grouped[r.team_id] || [];
    grouped[r.team_id].push(r);
  });
  const result = teams.map(t => ({ ...t.toJSON(), Employees: grouped[t.id] || [] }));
  res.json(result);
});

router.post('/', async (req, res) => {
  const orgId = req.user.organisation_id;
  const { name, description } = req.body;
  const team = await Team.create({ name, description, organisation_id: orgId });
  await writeLog({ organisation_id: orgId, user_id: req.user.id, action: 'team_created', meta: { team_id: team.id }});
  res.status(201).json(team);
});

router.put('/:id', async (req, res) => {
  const orgId = req.user.organisation_id;
  const team = await Team.findOne({ where: { id: req.params.id, organisation_id: orgId }});
  if (!team) return res.status(404).json({ message: 'Not found' });
  await team.update(req.body);
  await writeLog({ organisation_id: orgId, user_id: req.user.id, action: 'team_updated', meta: { team_id: team.id }});
  res.json(team);
});

router.delete('/:id', async (req, res) => {
  const orgId = req.user.organisation_id;
  const team = await Team.findOne({ where: { id: req.params.id, organisation_id: orgId }});
  if (!team) return res.status(404).json({ message: 'Not found' });
  await team.destroy();
  await writeLog({ organisation_id: orgId, user_id: req.user.id, action: 'team_deleted', meta: { team_id: team.id }});
  res.json({ message: 'deleted' });
});

// assign employees to team (batch)
router.post('/:teamId/assign', async (req, res) => {
  const orgId = req.user.organisation_id;
  const teamId = Number(req.params.teamId);
  const { employeeIds } = req.body;
  if (!Array.isArray(employeeIds)) return res.status(400).json({ message: 'employeeIds array required' });

  const assignments = [];
  for (const eid of employeeIds) {
    const emp = await Employee.findOne({ where: { id: eid, organisation_id: orgId }});
    if (!emp) continue;
    const [rec, created] = await EmployeeTeam.findOrCreate({ where: { employee_id: eid, team_id: teamId }, defaults: { employee_id: eid, team_id: teamId }});
    assignments.push({ employee_id: eid, created });
    await writeLog({ organisation_id: orgId, user_id: req.user.id, action: 'employee_assigned_to_team', meta: { employee_id: eid, team_id: teamId }});
  }
  res.json({ assignments });
});

// unassign
router.post('/:teamId/unassign', async (req, res) => {
  const orgId = req.user.organisation_id;
  const teamId = Number(req.params.teamId);
  const { employeeId } = req.body;
  await EmployeeTeam.destroy({ where: { employee_id: employeeId, team_id: teamId }});
  await writeLog({ organisation_id: orgId, user_id: req.user.id, action: 'employee_unassigned_from_team', meta: { employee_id: employeeId, team_id: teamId }});
  res.json({ message: 'unassigned' });
});

module.exports = router;
