const { Usuario } = require('../models');
const { Op } = require('sequelize');

// Busca usuarios por nome ou email, usado para convidar membros para um quadro.
async function buscar(req, res) {
  const termo = req.query.q || '';
  if (termo.length < 2) {
    return res.json([]);
  }

  const usuarios = await Usuario.findAll({
    where: {
      [Op.or]: [
        { nome: { [Op.iLike]: `%${termo}%` } },
        { email: { [Op.iLike]: `%${termo}%` } },
      ],
    },
    attributes: ['id', 'nome', 'email'],
    limit: 10,
  });

  return res.json(usuarios);
}

module.exports = { buscar };
