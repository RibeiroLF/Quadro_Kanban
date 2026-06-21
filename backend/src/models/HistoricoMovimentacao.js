const { Model, DataTypes } = require('sequelize');
const sequelize = require('../config/database');

class HistoricoMovimentacao extends Model {}

HistoricoMovimentacao.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    cartaoId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'cartao_id',
    },
    usuarioId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'usuario_id',
    },
    tipo: {
      type: DataTypes.ENUM('MOVER_COLUNA', 'MOVER_RAIA', 'CRIACAO', 'EDICAO'),
      allowNull: false,
    },
    origem: {
      type: DataTypes.STRING(60),
      allowNull: true,
    },
    destino: {
      type: DataTypes.STRING(60),
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'HistoricoMovimentacao',
    tableName: 'historico_movimentacoes',
  }
);

module.exports = HistoricoMovimentacao;
