const { Model, DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const COLUNAS_VALIDAS = ['A_FAZER', 'FAZENDO', 'FEITO'];
const PRIORIDADES_VALIDAS = ['BAIXA', 'MEDIA', 'ALTA'];

class Cartao extends Model {}

Cartao.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    identificador: {
      type: DataTypes.STRING(30),
      allowNull: false,
    },
    raiaId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'raia_id',
    },
    nome: {
      type: DataTypes.STRING(160),
      allowNull: false,
    },
    responsavelId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'responsavel_id',
    },
    dataLimite: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      field: 'data_limite',
    },
    prioridade: {
      type: DataTypes.ENUM(...PRIORIDADES_VALIDAS),
      allowNull: false,
      defaultValue: 'MEDIA',
    },
    descricao: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    colunaAtual: {
      type: DataTypes.ENUM(...COLUNAS_VALIDAS),
      allowNull: false,
      defaultValue: 'A_FAZER',
      field: 'coluna_atual',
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
  },
  {
    sequelize,
    modelName: 'Cartao',
    tableName: 'cartoes',
  }
);

module.exports = Cartao;
module.exports.COLUNAS_VALIDAS = COLUNAS_VALIDAS;
module.exports.PRIORIDADES_VALIDAS = PRIORIDADES_VALIDAS;
