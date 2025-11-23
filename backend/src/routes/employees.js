const express = require('express');
const auth = require('../middlewares/auth');
const Employee = require('../models/Employee');
const writeLog = require('../utils/logger');

const router = express.Router();
router.use(auth);

router.get('/', async (req, res) => {
  const orgId = req.user.organisation_id;
  const paginate = require('../utils/pagination');
  const { limit, offset, page } = paginate(req);

  const { rows, count } = await Employee.findAndCountAll({
    where: { organisation_id: orgId },
    limit,
    offset,
    order: [['id', 'DESC']]
  });

  res.json({
    page,
    limit,
    total: count,
    totalPages: Math.ceil(count / limit),
    data: rows
  });
});


router.post('/', async (req, res) => {
  const orgId = req.user.organisation_id;
  const { first_name, last_name, email, phone } = req.body;
  const emp = await Employee.create({ first_name, last_name, email, phone, organisation_id: orgId });
  await writeLog({ organisation_id: orgId, user_id: req.user.id, action: 'employee_created', meta: { employee_id: emp.id }});
  res.status(201).json(emp);
});

router.put('/:id', async (req, res) => {
  const orgId = req.user.organisation_id;
  const id = req.params.id;
  const emp = await Employee.findOne({ where: { id, organisation_id: orgId }});
  if (!emp) return res.status(404).json({ message: 'Not found' });
  await emp.update(req.body);
  await writeLog({ organisation_id: orgId, user_id: req.user.id, action: 'employee_updated', meta: { employee_id: id }});
  res.json(emp);
});

router.delete('/:id', async (req, res) => {
  const orgId = req.user.organisation_id;
  const id = req.params.id;
  const emp = await Employee.findOne({ where: { id, organisation_id: orgId }});
  if (!emp) return res.status(404).json({ message: 'Not found' });
  await emp.destroy();
  await writeLog({ organisation_id: orgId, user_id: req.user.id, action: 'employee_deleted', meta: { employee_id: id }});
  res.json({ message: 'deleted' });
});

module.exports = router;
