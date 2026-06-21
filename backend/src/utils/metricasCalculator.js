const { Op } = require('sequelize');

const MS_POR_HORA = 1000 * 60 * 60;

/**
 * Cycle time: tempo entre o cartao entrar em FAZENDO e entrar em FEITO.
 * Lead time: tempo entre a criacao do cartao e ele entrar em FEITO.
 */
function calcularCycleTime(cartao) {
  if (!cartao.entrouFazendoEm || !cartao.entrouFeitoEm) return null;
  const diffMs = new Date(cartao.entrouFeitoEm) - new Date(cartao.entrouFazendoEm);
  return Number((diffMs / MS_POR_HORA).toFixed(2));
}

function calcularLeadTime(cartao) {
  if (!cartao.entrouFeitoEm) return null;
  const diffMs = new Date(cartao.entrouFeitoEm) - new Date(cartao.createdAt);
  return Number((diffMs / MS_POR_HORA).toFixed(2));
}

/**
 * Throughput: quantidade de cartoes que entraram em FEITO dentro do periodo informado.
 */
async function calcularThroughput(Cartao, raiaIds, dataInicio, dataFim) {
  const total = await Cartao.count({
    where: {
      raiaId: { [Op.in]: raiaIds },
      colunaAtual: 'FEITO',
      entrouFeitoEm: { [Op.between]: [dataInicio, dataFim] },
    },
  });
  return total;
}

/**
 * WIP atual: quantidade de cartoes por coluna, considerando todas as raias do quadro.
 */
async function calcularWipAtual(Cartao, raiaIds) {
  const colunas = ['A_FAZER', 'FAZENDO', 'FEITO'];
  const resultado = {};
  for (const coluna of colunas) {
    resultado[coluna] = await Cartao.count({
      where: { raiaId: { [Op.in]: raiaIds }, colunaAtual: coluna },
    });
  }
  return resultado;
}

module.exports = {
  calcularCycleTime,
  calcularLeadTime,
  calcularThroughput,
  calcularWipAtual,
};
