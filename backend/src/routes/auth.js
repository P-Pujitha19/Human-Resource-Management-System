const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Organisation = require('../models/Organisation');
const User = require('../models/User');
const writeLog = require('../utils/logger');
require('dotenv').config();

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { orgName, adminName, email, password } = req.body;
    if (!orgName || !email || !password) return res.status(400).json({ message: 'Missing fields' });
    const org = await Organisation.create({ name: orgName });
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || '10', 10);
    const password_hash = await bcrypt.hash(password, saltRounds);
    const user = await User.create({ organisation_id: org.id, email, name: adminName, password_hash });
    const token = jwt.sign({ userId: user.id, orgId: org.id }, process.env.JWT_SECRET, { expiresIn: '8h' });
    await writeLog({ organisation_id: org.id, user_id: user.id, action: 'organisation_created', meta: { organisation_id: org.id }});
    await writeLog({ organisation_id: org.id, user_id: user.id, action: 'user_registered', meta: { user_id: user.id }});
    res.json({ token, user: { id: user.id, email: user.email, name: user.name, organisation_id: org.id }});
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });
    const token = jwt.sign({ userId: user.id, orgId: user.organisation_id }, process.env.JWT_SECRET, { expiresIn: '8h' });
    await writeLog({ organisation_id: user.organisation_id, user_id: user.id, action: 'user_logged_in', meta: {} });
    res.json({ token, user: { id: user.id, email: user.email, name: user.name }});
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/logout', async (req, res) => {
  const { userId, orgId } = req.body;
  await writeLog({ organisation_id: orgId, user_id: userId, action: 'user_logged_out', meta: {} });
  res.json({ message: 'logged out' });
});

module.exports = router;
