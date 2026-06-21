require('dotenv').config();
const express = require('express');
const cors = require('cors');

const sequelize = require('./config/database');
require('./models');

const authRoutes = require('./routes/authRoutes');
const apiRoutes = require('./routes/apiRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/saude', (req, res) => {
  res.json({ status: 'ok', servico: 'kanban-backend' });
});

app.use('/api/auth', authRoutes);
app.use('/api', apiRoutes);

app.use((req, res) => {
  res.status(404).json({ erro: 'Rota nao encontrada.' });
});

app.use((erro, req, res, next) => {
  console.error(erro);
  res.status(500).json({ erro: 'Erro interno do servidor.' });
});

const PORTA = process.env.PORT || 3001;

async function iniciar() {
  try {
    await sequelize.authenticate();
    console.log('Conexao com o banco de dados estabelecida.');

    await sequelize.sync();
    console.log('Modelos sincronizados com o banco de dados.');

    app.listen(PORTA, () => {
      console.log(`Servidor backend rodando em http://localhost:${PORTA}`);
    });
  } catch (erro) {
    console.error('Falha ao iniciar o servidor:', erro.message);
    process.exit(1);
  }
}

iniciar();

module.exports = app;
