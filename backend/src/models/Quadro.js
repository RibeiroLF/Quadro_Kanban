const { Model, DataTypes } = require('sequelize');
const sequelize = require('../config/database');

class Quadro extends Model {}

Quadro.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    nome: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    descricao: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    criadoPor: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'criado_por',
    },
  },
  {
    sequelize,
    modelName: 'Quadro',
    tableName: 'quadros',
  }
);

module.exports = Quadro;
