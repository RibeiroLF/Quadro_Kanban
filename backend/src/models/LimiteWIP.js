const { Model, DataTypes } = require('sequelize');
const sequelize = require('../config/database');

class LimiteWIP extends Model {}

LimiteWIP.init(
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
    coluna: {
      type: DataTypes.ENUM('A_FAZER', 'FAZENDO', 'FEITO'),
      allowNull: false,
    },
    limite: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: 'Numero maximo de cartoes na coluna. Nulo = sem limite.',
    },
  },
  {
    sequelize,
    modelName: 'LimiteWIP',
    tableName: 'limites_wip',
    indexes: [{ unique: true, fields: ['quadro_id', 'coluna'] }],
  }
);

module.exports = LimiteWIP;
