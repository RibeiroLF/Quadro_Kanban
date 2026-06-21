# Sistema de Gestao Kanban

Protótipo funcional desenvolvido para o trabalho prático da disciplina **Engenharia de Software**.

## Descrição

Sistema web de apoio à gestão de projetos por meio do método Kanban. Permite que usuários
criem quadros, organizem o trabalho em raias (swimlanes), criem cartões de atividade, movam
esses cartões entre colunas (A Fazer, Fazendo, Feito) e entre raias, configurem limites de
WIP (work in progress) por coluna e acompanhem métricas de fluxo (cycle time, lead time,
throughput e WIP atual).

## Equipe

- Diego de Sousa Silva (222035634)
- Luiz Filipe de Almeida Ribeiro (222035670)

## Tecnologias utilizadas

| Camada | Tecnologia |
|---|---|
| Front-end | React 18 (componentes funcionais e hooks) |
| Back-end | Node.js + Express |
| Banco de dados | PostgreSQL + Sequelize (ORM) |
| Autenticação | JSON Web Tokens (JWT) |
| Comunicação | API REST (JSON) |

## Estrutura do projeto

```
prototipo/
├── backend/            API REST (Node/Express/Sequelize)
│   └── src/
│       ├── config/         conexao com o banco
│       ├── models/         entidades Sequelize
│       ├── controllers/    regras de negocio
│       ├── routes/         definicao das rotas
│       ├── middleware/     autenticacao JWT
│       └── utils/          calculo de metricas e seed de dados
├── frontend/            aplicacao React
│   └── src/
│       ├── components/     telas e componentes de UI
│       ├── context/        contexto de autenticacao
│       ├── services/       comunicacao com a API
│       └── styles/         folha de estilos
└── database/
    └── schema.sql       script completo de criacao do banco
```

## Pré-requisitos

- Node.js 18 ou superior
- PostgreSQL 13 ou superior (local ou em um container)
- npm

## Instalação e execução

### 1. Banco de dados

Crie o banco e o usuário (ajuste os valores se preferir outros nomes):

```bash
sudo -u postgres psql
CREATE DATABASE kanban_db;
CREATE USER kanban_user WITH PASSWORD 'kanban_pass';
GRANT ALL PRIVILEGES ON DATABASE kanban_db TO kanban_user;
\q
```

As tabelas podem ser criadas de duas formas:

- **Automaticamente**, quando o backend inicia (`sequelize.sync()` cria as tabelas a partir
  dos models), ou
- **Manualmente**, executando o script completo em `database/schema.sql`, que também inclui
  dados de exemplo e as stored procedures de métricas:

```bash
psql -U kanban_user -d kanban_db -f database/schema.sql
```

> Se você executar o `schema.sql` manualmente, não é necessário rodar o `npm run seed` do
> backend (os dados de exemplo já estarão no banco).

### 2. Backend

```bash
cd backend
cp .env.example .env
# edite o .env se os dados de acesso ao banco forem diferentes
npm install
npm run seed     # opcional: cria usuarios e dados de teste (pule se já rodou o schema.sql)
npm start
```

O servidor inicia em `http://localhost:3001`.

### 3. Frontend

Em um novo terminal:

```bash
cd frontend
npm install
npm start
```

A aplicação abre em `http://localhost:3000` e já está configurada para conversar com a API
em `http://localhost:3001/api` (ajustável pela variável de ambiente `REACT_APP_API_URL`).

## Credenciais de teste

Geradas pelo `npm run seed` (ou já incluídas no `schema.sql`):

| E-mail | Senha |
|---|---|
| diego@teste.com | 123456 |
| luiz@teste.com | 123456 |

## Funcionalidades implementadas

- Cadastro de usuário e login com JWT
- Logout e proteção de rotas autenticadas
- CRUD completo de quadros
- CRUD completo de raias (com validação ao excluir raia com cartões)
- CRUD completo de cartões de atividade (identificador, nome, responsável, data limite,
  prioridade, descrição)
- Movimentação de cartões entre colunas via arrastar-e-soltar (drag and drop) ou pelo
  seletor dentro do cartão
- Movimentação de cartões entre raias
- Configuração de limite de WIP por coluna, com bloqueio ao tentar exceder o limite
- Contador de cartões por coluna
- Histórico de movimentações (criação, edição, mudança de coluna, mudança de raia)
- Cálculo de cycle time, lead time, throughput e WIP atual
- Participação de múltiplos usuários no mesmo quadro (convite e remoção de membros)

## Endpoints principais da API

| Método | Rota | Descrição |
|---|---|---|
| POST | /api/auth/cadastro | Cria um novo usuário |
| POST | /api/auth/login | Autentica e retorna um token JWT |
| GET | /api/quadros | Lista os quadros do usuário autenticado |
| POST | /api/quadros | Cria um novo quadro |
| GET | /api/quadros/:id | Detalha um quadro (raias, cartões, limites, membros) |
| PUT | /api/quadros/:id/limite-wip | Configura o limite de WIP de uma coluna |
| POST | /api/quadros/:id/membros | Convida um usuário para o quadro |
| POST | /api/quadros/:quadroId/raias | Cria uma raia |
| POST | /api/raias/:raiaId/cartoes | Cria um cartão |
| PUT | /api/cartoes/:id/mover-coluna | Move um cartão entre colunas |
| PUT | /api/cartoes/:id/mover-raia | Move um cartão entre raias |
| GET | /api/quadros/:quadroId/metricas | Retorna cycle time, lead time, throughput e WIP |

## Observações

Este protótipo foi construído com foco didático para a disciplina de Engenharia de
Software, priorizando clareza do código e cobertura das funcionalidades especificadas no
enunciado do trabalho.
