require('dotenv').config();
const bcrypt = require('bcryptjs');
const sequelize = require('../config/database');
const { Usuario, Quadro, Raia, Cartao, Participante, LimiteWIP } = require('../models');

async function seed() {
  await sequelize.sync();

  const senhaHash = await bcrypt.hash('123456', 10);

  const [diego] = await Usuario.findOrCreate({
    where: { email: 'diego@teste.com' },
    defaults: { nome: 'Diego Sousa', senhaHash },
  });

  const [luiz] = await Usuario.findOrCreate({
    where: { email: 'luiz@teste.com' },
    defaults: { nome: 'Luiz Filipe', senhaHash },
  });

  const quadro = await Quadro.create({
    nome: 'Projeto de Software',
    descricao: 'Quadro de exemplo para demonstracao do sistema.',
    criadoPor: diego.id,
  });

  await Participante.create({ quadroId: quadro.id, usuarioId: diego.id, papel: 'DONO' });
  await Participante.create({ quadroId: quadro.id, usuarioId: luiz.id, papel: 'MEMBRO' });

  for (const coluna of ['A_FAZER', 'FAZENDO', 'FEITO']) {
    await LimiteWIP.create({ quadroId: quadro.id, coluna, limite: coluna === 'FAZENDO' ? 2 : null });
  }

  const raiaDev = await Raia.create({ quadroId: quadro.id, nome: 'Desenvolvimento', ordem: 0 });
  const raiaTestes = await Raia.create({ quadroId: quadro.id, nome: 'Testes', ordem: 1 });
  await Raia.create({ quadroId: quadro.id, nome: 'Documentacao', ordem: 2 });

  await Cartao.create({
    identificador: 'CARD-001',
    raiaId: raiaDev.id,
    nome: 'Implementar login',
    responsavelId: diego.id,
    dataLimite: '2026-05-10',
    prioridade: 'ALTA',
    descricao: 'Implementar tela e logica de autenticacao com JWT.',
    colunaAtual: 'A_FAZER',
  });

  await Cartao.create({
    identificador: 'CARD-002',
    raiaId: raiaTestes.id,
    nome: 'Criar banco de dados',
    responsavelId: luiz.id,
    dataLimite: '2026-05-12',
    prioridade: 'ALTA',
    descricao: 'Modelar e criar o script SQL do banco de dados.',
    colunaAtual: 'A_FAZER',
  });

  console.log('Seed concluido com sucesso.');
  console.log('Usuarios de teste: diego@teste.com / luiz@teste.com - senha: 123456');
  process.exit(0);
}

seed().catch((erro) => {
  console.error('Erro ao executar seed:', erro);
  process.exit(1);
});
