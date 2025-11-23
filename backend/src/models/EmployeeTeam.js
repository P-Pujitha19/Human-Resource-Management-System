const { DataTypes } = require('sequelize');
const sequelize = require('../db');

const EmployeeTeam = sequelize.define('EmployeeTeam', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  employee_id: { type: DataTypes.INTEGER },
  team_id: { type: DataTypes.INTEGER }
}, { tableName: 'employee_teams', timestamps: true, createdAt: 'assigned_at', updatedAt: false });

module.exports = EmployeeTeam;
