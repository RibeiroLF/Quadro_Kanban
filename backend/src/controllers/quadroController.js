const { Quadro, Raia, Participante, Usuario, LimiteWIP, Cartao } = require('../models');

const COLUNAS = ['A_FAZER', 'FAZENDO', 'FEITO'];

// Verifica se o usuario logado participa do quadro (dono ou membro).
async function usuarioParticipaDoQuadro(quadroId, usuarioId) {
  const participacao = await Participante.findOne({
    where: { quadroId, usuarioId },
  });
  return !!participacao;
}

async function listar(req, res) {
  const participacoes = await Participante.findAll({
    where: { usuarioId: req.usuarioId },
    include: [{ model: Quadro, include: [{ model: Usuario, as: 'criador', attributes: ['id', 'nome'] }] }],
  });

  const quadros = participacoes.map((p) => ({
    id: p.Quadro.id,
    nome: p.Quadro.nome,
    descricao: p.Quadro.descricao,
    papel: p.papel,
    criador: p.Quadro.criador ? p.Quadro.criador.nome : null,
    criadoEm: p.Quadro.createdAt,
  }));

  return res.json(quadros);
}

async function criar(req, res) {
  const { nome, descricao, raiaInicial } = req.body;

  if (!nome) {
    return res.status(400).json({ erro: 'O nome do quadro e obrigatorio.' });
  }

  const quadro = await Quadro.create({
    nome,
    descricao: descricao || null,
    criadoPor: req.usuarioId,
  });

  await Participante.create({
    quadroId: quadro.id,
    usuarioId: req.usuarioId,
    papel: 'DONO',
  });

  await Raia.create({
    quadroId: quadro.id,
    nome: raiaInicial || 'Geral',
    ordem: 0,
  });

  await Promise.all(
    COLUNAS.map((coluna) => LimiteWIP.create({ quadroId: quadro.id, coluna, limite: null }))
  );

  return res.status(201).json(quadro);
}

async function detalhar(req, res) {
  const { id } = req.params;

  if (!(await usuarioParticipaDoQuadro(id, req.usuarioId))) {
    return res.status(403).json({ erro: 'Voce nao participa deste quadro.' });
  }

  const quadro = await Quadro.findByPk(id, {
    include: [
      {
        model: Raia,
        as: 'raias',
        include: [
          {
            model: Cartao,
            as: 'cartoes',
            include: [{ model: Usuario, as: 'responsavel', attributes: ['id', 'nome'] }],
          },
        ],
      },
      { model: LimiteWIP, as: 'limitesWip' },
      { model: Usuario, as: 'membros', attributes: ['id', 'nome', 'email'], through: { attributes: ['papel'] } },
    ],
    order: [[{ model: Raia, as: 'raias' }, 'ordem', 'ASC']],
  });

  if (!quadro) return res.status(404).json({ erro: 'Quadro nao encontrado.' });

  return res.json(quadro);
}

async function atualizar(req, res) {
  const { id } = req.params;
  const { nome, descricao } = req.body;

  if (!(await usuarioParticipaDoQuadro(id, req.usuarioId))) {
    return res.status(403).json({ erro: 'Voce nao participa deste quadro.' });
  }

  const quadro = await Quadro.findByPk(id);
  if (!quadro) return res.status(404).json({ erro: 'Quadro nao encontrado.' });

  if (nome !== undefined) quadro.nome = nome;
  if (descricao !== undefined) quadro.descricao = descricao;
  await quadro.save();

  return res.json(quadro);
}

async function excluir(req, res) {
  const { id } = req.params;

  const participacao = await Participante.findOne({
    where: { quadroId: id, usuarioId: req.usuarioId },
  });

  if (!participacao || participacao.papel !== 'DONO') {
    return res.status(403).json({ erro: 'Somente o dono do quadro pode exclui-lo.' });
  }

  const quadro = await Quadro.findByPk(id);
  if (!quadro) return res.status(404).json({ erro: 'Quadro nao encontrado.' });

  await quadro.destroy();
  return res.status(204).send();
}

async function configurarLimiteWip(req, res) {
  const { id } = req.params;
  const { coluna, limite } = req.body;

  if (!(await usuarioParticipaDoQuadro(id, req.usuarioId))) {
    return res.status(403).json({ erro: 'Voce nao participa deste quadro.' });
  }
  if (!COLUNAS.includes(coluna)) {
    return res.status(400).json({ erro: 'Coluna invalida.' });
  }

  let registro = await LimiteWIP.findOne({ where: { quadroId: id, coluna } });
  if (!registro) {
    registro = await LimiteWIP.create({ quadroId: id, coluna, limite });
  } else {
    registro.limite = limite === null || limite === '' ? null : Number(limite);
    await registro.save();
  }

  return res.json(registro);
}

async function convidarUsuario(req, res) {
  const { id } = req.params;
  const { email } = req.body;

  if (!(await usuarioParticipaDoQuadro(id, req.usuarioId))) {
    return res.status(403).json({ erro: 'Voce nao participa deste quadro.' });
  }

  const usuario = await Usuario.findOne({ where: { email } });
  if (!usuario) {
    return res.status(404).json({ erro: 'Nenhum usuario encontrado com este email.' });
  }

  const jaParticipa = await usuarioParticipaDoQuadro(id, usuario.id);
  if (jaParticipa) {
    return res.status(409).json({ erro: 'Este usuario ja participa do quadro.' });
  }

  const participante = await Participante.create({
    quadroId: id,
    usuarioId: usuario.id,
    papel: 'MEMBRO',
  });

  return res.status(201).json({ participante, usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email } });
}

async function removerUsuario(req, res) {
  const { id, usuarioId } = req.params;

  const solicitante = await Participante.findOne({ where: { quadroId: id, usuarioId: req.usuarioId } });
  if (!solicitante || solicitante.papel !== 'DONO') {
    return res.status(403).json({ erro: 'Somente o dono do quadro pode remover membros.' });
  }
  if (Number(usuarioId) === Number(req.usuarioId)) {
    return res.status(400).json({ erro: 'O dono nao pode remover a si mesmo. Exclua o quadro se necessario.' });
  }

  await Participante.destroy({ where: { quadroId: id, usuarioId } });
  return res.status(204).send();
}

module.exports = {
  listar,
  criar,
  detalhar,
  atualizar,
  excluir,
  configurarLimiteWip,
  convidarUsuario,
  removerUsuario,
  usuarioParticipaDoQuadro,
};
