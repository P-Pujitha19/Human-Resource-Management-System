const Log = require('../models/Log');

async function writeLog({ organisation_id, user_id, action, meta }) {
  try {
    await Log.create({ organisation_id, user_id, action, meta });
    console.info(`[${new Date().toISOString()}] org:${organisation_id} user:${user_id} action:${action} meta:${JSON.stringify(meta||{})}`);
  } catch (err) {
    console.error('Log write failed', err);
  }
}

module.exports = writeLog;
