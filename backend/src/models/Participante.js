const { Model, DataTypes } = require('sequelize');
const sequelize = require('../config/database');

class Participante extends Model {}

Participante.init(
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
    usuarioId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'usuario_id',
    },
    papel: {
      type: DataTypes.ENUM('DONO', 'MEMBRO'),
      allowNull: false,
      defaultValue: 'MEMBRO',
    },
  },
  {
    sequelize,
    modelName: 'Participante',
    tableName: 'participantes',
  }
);

module.exports = Participante;
