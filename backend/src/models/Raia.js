const { Model, DataTypes } = require('sequelize');
const sequelize = require('../config/database');

class Raia extends Model {}

Raia.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    quadroId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'quadro_id',
    },
    nome: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    ordem: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
  },
  {
    sequelize,
    modelName: 'Raia',
    tableName: 'raias',
  }
);

module.exports = Raia;
