const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Usuario } = require('../models');

function gerarToken(usuario) {
  return jwt.sign(
    { id: usuario.id, nome: usuario.nome },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );
}

async function cadastrar(req, res) {
  try {
    const { nome, email, senha } = req.body;

    if (!nome || !email || !senha) {
      return res.status(400).json({ erro: 'Nome, email e senha sao obrigatorios.' });
    }
    if (senha.length < 6) {
      return res.status(400).json({ erro: 'A senha deve ter no minimo 6 caracteres.' });
    }

    const existente = await Usuario.findOne({ where: { email } });
    if (existente) {
      return res.status(409).json({ erro: 'Ja existe um usuario cadastrado com este email.' });
    }

    const senhaHash = await bcrypt.hash(senha, 10);
    const usuario = await Usuario.create({ nome, email, senhaHash });

    const token = gerarToken(usuario);
    return res.status(201).json({
      usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email },
      token,
    });
  } catch (erro) {
    return res.status(500).json({ erro: 'Erro ao cadastrar usuario.', detalhe: erro.message });
  }
}

async function login(req, res) {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({ erro: 'Email e senha sao obrigatorios.' });
    }

    const usuario = await Usuario.findOne({ where: { email } });
    if (!usuario) {
      return res.status(401).json({ erro: 'Credenciais invalidas.' });
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senhaHash);
    if (!senhaValida) {
      return res.status(401).json({ erro: 'Credenciais invalidas.' });
    }

    const token = gerarToken(usuario);
    return res.json({
      usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email },
      token,
    });
  } catch (erro) {
    return res.status(500).json({ erro: 'Erro ao autenticar.', detalhe: erro.message });
  }
}

async function perfil(req, res) {
  const usuario = await Usuario.findByPk(req.usuarioId, {
    attributes: ['id', 'nome', 'email', 'createdAt'],
  });
  if (!usuario) return res.status(404).json({ erro: 'Usuario nao encontrado.' });
  return res.json(usuario);
}

module.exports = { cadastrar, login, perfil };
