const { Model, DataTypes } = require('sequelize');
const sequelize = require('../config/database');

class Metrica extends Model {}

Metrica.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    cartaoId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
      field: 'cartao_id',
    },
    entrouFazendoEm: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'entrou_fazendo_em',
    },
    entrouFeitoEm: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'entrou_feito_em',
    },
    cycleTimeHoras: {
      type: DataTypes.FLOAT,
      allowNull: true,
      field: 'cycle_time_horas',
    },
    leadTimeHoras: {
      type: DataTypes.FLOAT,
      allowNull: true,
      field: 'lead_time_horas',
    },
  },
  {
    sequelize,
    modelName: 'Metrica',
    tableName: 'metricas',
  }
);

module.exports = Metrica;
