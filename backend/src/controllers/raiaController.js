const { Raia, Cartao, Quadro } = require('../models');
const { usuarioParticipaDoQuadro } = require('./quadroController');

async function listar(req, res) {
  const { quadroId } = req.params;

  if (!(await usuarioParticipaDoQuadro(quadroId, req.usuarioId))) {
    return res.status(403).json({ erro: 'Voce nao participa deste quadro.' });
  }

  const raias = await Raia.findAll({
    where: { quadroId },
    include: [{ model: Cartao, as: 'cartoes' }],
    order: [['ordem', 'ASC']],
  });

  return res.json(raias);
}

async function criar(req, res) {
  const { quadroId } = req.params;
  const { nome } = req.body;

  if (!(await usuarioParticipaDoQuadro(quadroId, req.usuarioId))) {
    return res.status(403).json({ erro: 'Voce nao participa deste quadro.' });
  }
  if (!nome) {
    return res.status(400).json({ erro: 'O nome da raia e obrigatorio.' });
  }

  const quadro = await Quadro.findByPk(quadroId);
  if (!quadro) return res.status(404).json({ erro: 'Quadro nao encontrado.' });

  const ultima = await Raia.findOne({ where: { quadroId }, order: [['ordem', 'DESC']] });
  const ordem = ultima ? ultima.ordem + 1 : 0;

  const raia = await Raia.create({ quadroId, nome, ordem });
  return res.status(201).json(raia);
}

async function atualizar(req, res) {
  const { id } = req.params;
  const { nome, ordem } = req.body;

  const raia = await Raia.findByPk(id);
  if (!raia) return res.status(404).json({ erro: 'Raia nao encontrada.' });

  if (!(await usuarioParticipaDoQuadro(raia.quadroId, req.usuarioId))) {
    return res.status(403).json({ erro: 'Voce nao participa deste quadro.' });
  }

  if (nome !== undefined) raia.nome = nome;
  if (ordem !== undefined) raia.ordem = ordem;
  await raia.save();

  return res.json(raia);
}

async function excluir(req, res) {
  const { id } = req.params;

  const raia = await Raia.findByPk(id);
  if (!raia) return res.status(404).json({ erro: 'Raia nao encontrada.' });

  if (!(await usuarioParticipaDoQuadro(raia.quadroId, req.usuarioId))) {
    return res.status(403).json({ erro: 'Voce nao participa deste quadro.' });
  }

  const quantidadeCartoes = await Cartao.count({ where: { raiaId: id } });
  if (quantidadeCartoes > 0 && req.query.forcar !== 'true') {
    return res.status(409).json({
      erro: `Esta raia possui ${quantidadeCartoes} cartao(oes). Mova ou exclua os cartoes antes, ou repita a exclusao com ?forcar=true.`,
    });
  }

  await raia.destroy();
  return res.status(204).send();
}

module.exports = { listar, criar, atualizar, excluir };
