const { Raia, Cartao, Metrica } = require('../models');
const { usuarioParticipaDoQuadro } = require('./quadroController');
const { calcularThroughput, calcularWipAtual } = require('../utils/metricasCalculator');

async function obterRaiaIds(quadroId) {
  const raias = await Raia.findAll({ where: { quadroId }, attributes: ['id'] });
  return raias.map((r) => r.id);
}

async function resumo(req, res) {
  const { quadroId } = req.params;
  const { dataInicio, dataFim } = req.query;

  if (!(await usuarioParticipaDoQuadro(quadroId, req.usuarioId))) {
    return res.status(403).json({ erro: 'Voce nao participa deste quadro.' });
  }

  const raiaIds = await obterRaiaIds(quadroId);
  if (raiaIds.length === 0) {
    return res.json({ wipAtual: { A_FAZER: 0, FAZENDO: 0, FEITO: 0 }, throughput: 0, cartoesConcluidos: [] });
  }

  const inicio = dataInicio ? new Date(dataInicio) : new Date(0);
  const fim = dataFim ? new Date(dataFim) : new Date();

  const wipAtual = await calcularWipAtual(Cartao, raiaIds);
  const throughput = await calcularThroughput(Cartao, raiaIds, inicio, fim);

  const cartoesConcluidos = await Cartao.findAll({
    where: { raiaId: raiaIds, colunaAtual: 'FEITO' },
    include: [{ model: Metrica, as: 'metrica' }],
    order: [['entrouFeitoEm', 'DESC']],
    limit: 50,
  });

  const metricas = cartoesConcluidos.map((c) => ({
    id: c.id,
    identificador: c.identificador,
    nome: c.nome,
    cycleTimeHoras: c.metrica ? c.metrica.cycleTimeHoras : null,
    leadTimeHoras: c.metrica ? c.metrica.leadTimeHoras : null,
    entrouFeitoEm: c.entrouFeitoEm,
  }));

  const cycleTimes = metricas.map((m) => m.cycleTimeHoras).filter((v) => v !== null);
  const leadTimes = metricas.map((m) => m.leadTimeHoras).filter((v) => v !== null);
  const media = (arr) => (arr.length ? Number((arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(2)) : null);

  return res.json({
    wipAtual,
    throughput,
    cycleTimeMedioHoras: media(cycleTimes),
    leadTimeMedioHoras: media(leadTimes),
    cartoesConcluidos: metricas,
  });
}

module.exports = { resumo };
