require('dotenv').config();
const sequelize = require('../db');
const Organisation = require('../models/Organisation');
const User = require('../models/User');
const Employee = require('../models/Employee');
const Team = require('../models/Team');
const EmployeeTeam = require('../models/EmployeeTeam');
const bcrypt = require('bcrypt');

async function seed() {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ force: true });
    console.log('DB synced (force: true)');

    const org = await Organisation.create({ name: 'Acme Corp' });
    const password_hash = await bcrypt.hash('Password123', parseInt(process.env.BCRYPT_SALT_ROUNDS || '10', 10));
    const admin = await User.create({ organisation_id: org.id, email: 'admin@acme.com', name: 'Admin User', password_hash });

    const emp1 = await Employee.create({ organisation_id: org.id, first_name: 'Alice', last_name: 'Johnson', email: 'alice@acme.com', phone: '1111111111' });
    const emp2 = await Employee.create({ organisation_id: org.id, first_name: 'Bob', last_name: 'Lee', email: 'bob@acme.com', phone: '2222222222' });
    const emp3 = await Employee.create({ organisation_id: org.id, first_name: 'Charlie', last_name: 'Kim', email: 'charlie@acme.com', phone: '3333333333' });

    const team1 = await Team.create({ organisation_id: org.id, name: 'Engineering', description: 'Engineering team' });
    const team2 = await Team.create({ organisation_id: org.id, name: 'Design', description: 'Design team' });

    await EmployeeTeam.create({ employee_id: emp1.id, team_id: team1.id });
    await EmployeeTeam.create({ employee_id: emp2.id, team_id: team1.id });
    await EmployeeTeam.create({ employee_id: emp3.id, team_id: team2.id });

    console.log('Seed complete. Admin credentials: admin@acme.com / Password123');
    process.exit(0);
  } catch (err) {
    console.error('Seed failed', err);
    process.exit(1);
  }
}

seed();
