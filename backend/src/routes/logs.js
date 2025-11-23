const express = require('express');
const auth = require('../middlewares/auth');
const Log = require('../models/Log');

const router = express.Router();
router.use(auth);

router.get('/', async (req, res) => {
  const orgId = req.user.organisation_id;
  const logs = await Log.findAll({ where: { organisation_id: orgId }, order: [['timestamp', 'DESC']], limit: 500 });
  res.json(logs);
});

module.exports = router;
