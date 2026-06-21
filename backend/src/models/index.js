const sequelize = require('../config/database');
const Usuario = require('./Usuario');
const Quadro = require('./Quadro');
const Raia = require('./Raia');
const Cartao = require('./Cartao');
const Participante = require('./Participante');
const LimiteWIP = require('./LimiteWIP');
const Metrica = require('./Metrica');
const HistoricoMovimentacao = require('./HistoricoMovimentacao');

// Usuario <-> Quadro (criador)
Usuario.hasMany(Quadro, { foreignKey: 'criadoPor', as: 'quadrosCriados' });
Quadro.belongsTo(Usuario, { foreignKey: 'criadoPor', as: 'criador' });

// Quadro <-> Raia
Quadro.hasMany(Raia, { foreignKey: 'quadroId', as: 'raias', onDelete: 'CASCADE' });
Raia.belongsTo(Quadro, { foreignKey: 'quadroId', as: 'quadro' });

// Raia <-> Cartao
Raia.hasMany(Cartao, { foreignKey: 'raiaId', as: 'cartoes', onDelete: 'CASCADE' });
Cartao.belongsTo(Raia, { foreignKey: 'raiaId', as: 'raia' });

// Cartao <-> Usuario (responsavel)
Usuario.hasMany(Cartao, { foreignKey: 'responsavelId', as: 'cartoesResponsavel' });
Cartao.belongsTo(Usuario, { foreignKey: 'responsavelId', as: 'responsavel' });

// Quadro <-> Usuario (participantes - N:N)
Quadro.belongsToMany(Usuario, {
  through: Participante,
  foreignKey: 'quadroId',
  otherKey: 'usuarioId',
  as: 'membros',
});
Usuario.belongsToMany(Quadro, {
  through: Participante,
  foreignKey: 'usuarioId',
  otherKey: 'quadroId',
  as: 'quadrosParticipa',
});
Quadro.hasMany(Participante, { foreignKey: 'quadroId', as: 'participacoes', onDelete: 'CASCADE' });
Participante.belongsTo(Quadro, { foreignKey: 'quadroId' });
Participante.belongsTo(Usuario, { foreignKey: 'usuarioId' });

// Quadro <-> LimiteWIP
Quadro.hasMany(LimiteWIP, { foreignKey: 'quadroId', as: 'limitesWip', onDelete: 'CASCADE' });
LimiteWIP.belongsTo(Quadro, { foreignKey: 'quadroId' });

// Cartao <-> Metrica
Cartao.hasOne(Metrica, { foreignKey: 'cartaoId', as: 'metrica', onDelete: 'CASCADE' });
Metrica.belongsTo(Cartao, { foreignKey: 'cartaoId' });

// Cartao <-> HistoricoMovimentacao
Cartao.hasMany(HistoricoMovimentacao, { foreignKey: 'cartaoId', as: 'historico', onDelete: 'CASCADE' });
HistoricoMovimentacao.belongsTo(Cartao, { foreignKey: 'cartaoId' });
HistoricoMovimentacao.belongsTo(Usuario, { foreignKey: 'usuarioId' });

module.exports = {
  sequelize,
  Usuario,
  Quadro,
  Raia,
  Cartao,
  Participante,
  LimiteWIP,
  Metrica,
  HistoricoMovimentacao,
};
