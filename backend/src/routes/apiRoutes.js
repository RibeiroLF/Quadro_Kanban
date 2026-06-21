const express = require('express');
const router = express.Router();

const autenticar = require('../middleware/authMiddleware');
const usuarioController = require('../controllers/usuarioController');
const quadroController = require('../controllers/quadroController');
const raiaController = require('../controllers/raiaController');
const cartaoController = require('../controllers/cartaoController');
const metricaController = require('../controllers/metricaController');

// Todas as rotas abaixo exigem autenticacao.
router.use(autenticar);

// Usuarios (busca para convite)
router.get('/usuarios', usuarioController.buscar);

// Quadros
router.get('/quadros', quadroController.listar);
router.post('/quadros', quadroController.criar);
router.get('/quadros/:id', quadroController.detalhar);
router.put('/quadros/:id', quadroController.atualizar);
router.delete('/quadros/:id', quadroController.excluir);
router.put('/quadros/:id/limite-wip', quadroController.configurarLimiteWip);
router.post('/quadros/:id/membros', quadroController.convidarUsuario);
router.delete('/quadros/:id/membros/:usuarioId', quadroController.removerUsuario);

// Metricas (por quadro)
router.get('/quadros/:quadroId/metricas', metricaController.resumo);

// Raias
router.get('/quadros/:quadroId/raias', raiaController.listar);
router.post('/quadros/:quadroId/raias', raiaController.criar);
router.put('/raias/:id', raiaController.atualizar);
router.delete('/raias/:id', raiaController.excluir);

// Cartoes
router.get('/raias/:raiaId/cartoes', cartaoController.listarPorRaia);
router.post('/raias/:raiaId/cartoes', cartaoController.criar);
router.get('/cartoes/:id', cartaoController.detalhar);
router.put('/cartoes/:id', cartaoController.atualizar);
router.delete('/cartoes/:id', cartaoController.excluir);
router.put('/cartoes/:id/mover-coluna', cartaoController.moverColuna);
router.put('/cartoes/:id/mover-raia', cartaoController.moverRaia);

module.exports = router;
