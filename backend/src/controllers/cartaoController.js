const { Cartao, Raia, LimiteWIP, Metrica, HistoricoMovimentacao, Usuario } = require('../models');
const { usuarioParticipaDoQuadro } = require('./quadroController');
const { calcularCycleTime, calcularLeadTime } = require('../utils/metricasCalculator');

const COLUNAS_VALIDAS = ['A_FAZER', 'FAZENDO', 'FEITO'];

async function raiaComQuadro(raiaId) {
  return Raia.findByPk(raiaId);
}

async function gerarIdentificador(quadroId) {
  const total = await Cartao.count({
    include: [{ model: Raia, as: 'raia', where: { quadroId } }],
  });
  return `CARD-${String(total + 1).padStart(3, '0')}`;
}

async function listarPorRaia(req, res) {
  const { raiaId } = req.params;
  const raia = await raiaComQuadro(raiaId);
  if (!raia) return res.status(404).json({ erro: 'Raia nao encontrada.' });

  if (!(await usuarioParticipaDoQuadro(raia.quadroId, req.usuarioId))) {
    return res.status(403).json({ erro: 'Voce nao participa deste quadro.' });
  }

  const cartoes = await Cartao.findAll({
    where: { raiaId },
    include: [{ model: Usuario, as: 'responsavel', attributes: ['id', 'nome'] }],
    order: [['createdAt', 'ASC']],
  });

  return res.json(cartoes);
}

async function criar(req, res) {
  const { raiaId } = req.params;
  const { nome, responsavelId, dataLimite, prioridade, descricao } = req.body;

  const raia = await raiaComQuadro(raiaId);
  if (!raia) return res.status(404).json({ erro: 'Raia nao encontrada.' });

  if (!(await usuarioParticipaDoQuadro(raia.quadroId, req.usuarioId))) {
    return res.status(403).json({ erro: 'Voce nao participa deste quadro.' });
  }
  if (!nome) {
    return res.status(400).json({ erro: 'O nome do cartao e obrigatorio.' });
  }

  const identificador = await gerarIdentificador(raia.quadroId);

  const cartao = await Cartao.create({
    identificador,
    raiaId,
    nome,
    responsavelId: responsavelId || null,
    dataLimite: dataLimite || null,
    prioridade: prioridade || 'MEDIA',
    descricao: descricao || null,
    colunaAtual: 'A_FAZER',
  });

  await HistoricoMovimentacao.create({
    cartaoId: cartao.id,
    usuarioId: req.usuarioId,
    tipo: 'CRIACAO',
    origem: null,
    destino: 'A_FAZER',
  });

  return res.status(201).json(cartao);
}

async function detalhar(req, res) {
  const { id } = req.params;
  const cartao = await Cartao.findByPk(id, {
    include: [
      { model: Usuario, as: 'responsavel', attributes: ['id', 'nome'] },
      { model: Raia, as: 'raia' },
      { model: Metrica, as: 'metrica' },
      { model: HistoricoMovimentacao, as: 'historico', order: [['createdAt', 'ASC']] },
    ],
  });
  if (!cartao) return res.status(404).json({ erro: 'Cartao nao encontrado.' });

  if (!(await usuarioParticipaDoQuadro(cartao.raia.quadroId, req.usuarioId))) {
    return res.status(403).json({ erro: 'Voce nao participa deste quadro.' });
  }

  return res.json(cartao);
}

async function atualizar(req, res) {
  const { id } = req.params;
  const { nome, responsavelId, dataLimite, prioridade, descricao } = req.body;

  const cartao = await Cartao.findByPk(id, { include: [{ model: Raia, as: 'raia' }] });
  if (!cartao) return res.status(404).json({ erro: 'Cartao nao encontrado.' });

  if (!(await usuarioParticipaDoQuadro(cartao.raia.quadroId, req.usuarioId))) {
    return res.status(403).json({ erro: 'Voce nao participa deste quadro.' });
  }

  if (nome !== undefined) cartao.nome = nome;
  if (responsavelId !== undefined) cartao.responsavelId = responsavelId;
  if (dataLimite !== undefined) cartao.dataLimite = dataLimite;
  if (prioridade !== undefined) cartao.prioridade = prioridade;
  if (descricao !== undefined) cartao.descricao = descricao;
  await cartao.save();

  await HistoricoMovimentacao.create({
    cartaoId: cartao.id,
    usuarioId: req.usuarioId,
    tipo: 'EDICAO',
    origem: null,
    destino: null,
  });

  return res.json(cartao);
}

async function excluir(req, res) {
  const { id } = req.params;
  const cartao = await Cartao.findByPk(id, { include: [{ model: Raia, as: 'raia' }] });
  if (!cartao) return res.status(404).json({ erro: 'Cartao nao encontrado.' });

  if (!(await usuarioParticipaDoQuadro(cartao.raia.quadroId, req.usuarioId))) {
    return res.status(403).json({ erro: 'Voce nao participa deste quadro.' });
  }

  await cartao.destroy();
  return res.status(204).send();
}

// Move um cartao para outra coluna, respeitando o limite de WIP configurado.
async function moverColuna(req, res) {
  const { id } = req.params;
  const { colunaDestino } = req.body;

  if (!COLUNAS_VALIDAS.includes(colunaDestino)) {
    return res.status(400).json({ erro: 'Coluna de destino invalida.' });
  }

  const cartao = await Cartao.findByPk(id, { include: [{ model: Raia, as: 'raia' }] });
  if (!cartao) return res.status(404).json({ erro: 'Cartao nao encontrado.' });

  const quadroId = cartao.raia.quadroId;
  if (!(await usuarioParticipaDoQuadro(quadroId, req.usuarioId))) {
    return res.status(403).json({ erro: 'Voce nao participa deste quadro.' });
  }

  const colunaOrigem = cartao.colunaAtual;
  if (colunaOrigem === colunaDestino) {
    return res.json(cartao);
  }

  // Validacao de limite de WIP na coluna de destino.
  const limiteConfig = await LimiteWIP.findOne({ where: { quadroId, coluna: colunaDestino } });
  if (limiteConfig && limiteConfig.limite !== null) {
    const raiasDoQuadro = await Raia.findAll({ where: { quadroId }, attributes: ['id'] });
    const raiaIds = raiasDoQuadro.map((r) => r.id);
    const totalNaColuna = await Cartao.count({
      where: { raiaId: raiaIds, colunaAtual: colunaDestino },
    });
    if (totalNaColuna >= limiteConfig.limite) {
      return res.status(409).json({
        erro: `Limite de WIP excedido para a coluna ${colunaDestino} (limite: ${limiteConfig.limite}, atual: ${totalNaColuna}).`,
      });
    }
  }

  cartao.colunaAtual = colunaDestino;

  if (colunaDestino === 'FAZENDO' && !cartao.entrouFazendoEm) {
    cartao.entrouFazendoEm = new Date();
  }
  if (colunaDestino === 'FEITO') {
    cartao.entrouFeitoEm = new Date();
  }

  await cartao.save();

  await HistoricoMovimentacao.create({
    cartaoId: cartao.id,
    usuarioId: req.usuarioId,
    tipo: 'MOVER_COLUNA',
    origem: colunaOrigem,
    destino: colunaDestino,
  });

  // Atualiza/cria registro de metricas quando o cartao chega em FEITO.
  if (colunaDestino === 'FEITO') {
    const cycleTime = calcularCycleTime(cartao);
    const leadTime = calcularLeadTime(cartao);

    await Metrica.upsert({
      cartaoId: cartao.id,
      entrouFazendoEm: cartao.entrouFazendoEm,
      entrouFeitoEm: cartao.entrouFeitoEm,
      cycleTimeHoras: cycleTime,
      leadTimeHoras: leadTime,
    });
  }

  return res.json(cartao);
}

async function moverRaia(req, res) {
  const { id } = req.params;
  const { raiaDestinoId } = req.body;

  const cartao = await Cartao.findByPk(id, { include: [{ model: Raia, as: 'raia' }] });
  if (!cartao) return res.status(404).json({ erro: 'Cartao nao encontrado.' });

  const raiaDestino = await Raia.findByPk(raiaDestinoId);
  if (!raiaDestino) return res.status(404).json({ erro: 'Raia de destino nao encontrada.' });

  if (raiaDestino.quadroId !== cartao.raia.quadroId) {
    return res.status(400).json({ erro: 'A raia de destino deve pertencer ao mesmo quadro.' });
  }
  if (!(await usuarioParticipaDoQuadro(cartao.raia.quadroId, req.usuarioId))) {
    return res.status(403).json({ erro: 'Voce nao participa deste quadro.' });
  }

  const raiaOrigemNome = cartao.raia.nome;
  cartao.raiaId = raiaDestinoId;
  await cartao.save();

  await HistoricoMovimentacao.create({
    cartaoId: cartao.id,
    usuarioId: req.usuarioId,
    tipo: 'MOVER_RAIA',
    origem: raiaOrigemNome,
    destino: raiaDestino.nome,
  });

  return res.json(cartao);
}

module.exports = {
  listarPorRaia,
  criar,
  detalhar,
  atualizar,
  excluir,
  moverColuna,
  moverRaia,
};
