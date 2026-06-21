-- =====================================================================
-- Sistema de Gestao Kanban - Script de criacao do banco de dados
-- SGBD: PostgreSQL 15+
-- =====================================================================

-- 1. CRIACAO DO BANCO DE DADOS
-- Execute esta linha conectado ao banco "postgres" (psql -U postgres)
-- CREATE DATABASE kanban_db;
-- \c kanban_db

-- =====================================================================
-- 2. CRIACAO DAS TABELAS
-- =====================================================================

CREATE TABLE usuarios (
    id              SERIAL PRIMARY KEY,
    nome            VARCHAR(120) NOT NULL,
    email           VARCHAR(160) NOT NULL UNIQUE,
    senha_hash      VARCHAR(255) NOT NULL,
    created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP NOT NULL DEFAULT NOW()
);
COMMENT ON TABLE usuarios IS 'Contas de usuario do sistema. Cada usuario pode participar de varios quadros.';

CREATE TABLE quadros (
    id              SERIAL PRIMARY KEY,
    nome            VARCHAR(120) NOT NULL,
    descricao       TEXT,
    criado_por      INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
    created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP NOT NULL DEFAULT NOW()
);
COMMENT ON TABLE quadros IS 'Quadros Kanban. Cada quadro possui colunas fixas A_FAZER, FAZENDO e FEITO.';

CREATE TABLE raias (
    id              SERIAL PRIMARY KEY,
    quadro_id       INTEGER NOT NULL REFERENCES quadros(id) ON DELETE CASCADE,
    nome            VARCHAR(120) NOT NULL,
    ordem           INTEGER NOT NULL DEFAULT 0,
    created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP NOT NULL DEFAULT NOW()
);
COMMENT ON TABLE raias IS 'Swimlanes (raias horizontais) que agrupam cartoes dentro de um quadro.';

CREATE TABLE cartoes (
    id                  SERIAL PRIMARY KEY,
    identificador       VARCHAR(30) NOT NULL,
    raia_id             INTEGER NOT NULL REFERENCES raias(id) ON DELETE CASCADE,
    nome                VARCHAR(160) NOT NULL,
    responsavel_id      INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
    data_limite         DATE,
    prioridade          VARCHAR(10) NOT NULL DEFAULT 'MEDIA'
                        CHECK (prioridade IN ('BAIXA', 'MEDIA', 'ALTA')),
    descricao           TEXT,
    coluna_atual        VARCHAR(10) NOT NULL DEFAULT 'A_FAZER'
                        CHECK (coluna_atual IN ('A_FAZER', 'FAZENDO', 'FEITO')),
    entrou_fazendo_em   TIMESTAMP,
    entrou_feito_em     TIMESTAMP,
    created_at          TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMP NOT NULL DEFAULT NOW()
);
COMMENT ON TABLE cartoes IS 'Cartoes de atividade (tarefas) que transitam entre colunas e raias de um quadro.';

CREATE TABLE participantes (
    id              SERIAL PRIMARY KEY,
    quadro_id       INTEGER NOT NULL REFERENCES quadros(id) ON DELETE CASCADE,
    usuario_id      INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    papel           VARCHAR(10) NOT NULL DEFAULT 'MEMBRO'
                    CHECK (papel IN ('DONO', 'MEMBRO')),
    created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE (quadro_id, usuario_id)
);
COMMENT ON TABLE participantes IS 'Relacao N:N entre usuarios e quadros, controlando quem pode acessar cada quadro.';

CREATE TABLE limites_wip (
    id              SERIAL PRIMARY KEY,
    quadro_id       INTEGER NOT NULL REFERENCES quadros(id) ON DELETE CASCADE,
    coluna          VARCHAR(10) NOT NULL CHECK (coluna IN ('A_FAZER', 'FAZENDO', 'FEITO')),
    limite          INTEGER,
    created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE (quadro_id, coluna)
);
COMMENT ON TABLE limites_wip IS 'Limite maximo de cartoes (work-in-progress) configurado por coluna em cada quadro. Limite nulo significa sem restricao.';

CREATE TABLE metricas (
    id                  SERIAL PRIMARY KEY,
    cartao_id           INTEGER NOT NULL UNIQUE REFERENCES cartoes(id) ON DELETE CASCADE,
    entrou_fazendo_em   TIMESTAMP,
    entrou_feito_em     TIMESTAMP,
    cycle_time_horas    DOUBLE PRECISION,
    lead_time_horas     DOUBLE PRECISION,
    created_at          TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMP NOT NULL DEFAULT NOW()
);
COMMENT ON TABLE metricas IS 'Snapshot de cycle time e lead time calculado quando um cartao chega na coluna FEITO.';

CREATE TABLE historico_movimentacoes (
    id              SERIAL PRIMARY KEY,
    cartao_id       INTEGER NOT NULL REFERENCES cartoes(id) ON DELETE CASCADE,
    usuario_id      INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
    tipo            VARCHAR(20) NOT NULL
                    CHECK (tipo IN ('MOVER_COLUNA', 'MOVER_RAIA', 'CRIACAO', 'EDICAO')),
    origem          VARCHAR(60),
    destino         VARCHAR(60),
    created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP NOT NULL DEFAULT NOW()
);
COMMENT ON TABLE historico_movimentacoes IS 'Log de auditoria de criacao, edicao e movimentacao de cartoes entre colunas/raias.';

-- =====================================================================
-- 3. INDICES
-- =====================================================================

CREATE INDEX idx_raias_quadro_id ON raias(quadro_id);
CREATE INDEX idx_cartoes_raia_id ON cartoes(raia_id);
CREATE INDEX idx_cartoes_coluna_atual ON cartoes(coluna_atual);
CREATE INDEX idx_cartoes_responsavel_id ON cartoes(responsavel_id);
CREATE INDEX idx_participantes_usuario_id ON participantes(usuario_id);
CREATE INDEX idx_participantes_quadro_id ON participantes(quadro_id);
CREATE INDEX idx_historico_cartao_id ON historico_movimentacoes(cartao_id);
CREATE INDEX idx_metricas_cartao_id ON metricas(cartao_id);

-- =====================================================================
-- 4. DADOS DE EXEMPLO
-- =====================================================================

INSERT INTO usuarios (nome, email, senha_hash) VALUES
('Diego Sousa', 'diego@teste.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy'),
('Luiz Filipe', 'luiz@teste.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy'),
('Maria Avaliadora', 'maria@teste.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy');

INSERT INTO quadros (nome, descricao, criado_por) VALUES
('Projeto de Software', 'Quadro de demonstracao do sistema de gestao Kanban.', 1),
('Estudos Bacen', 'Quadro pessoal de organizacao de estudos.', 2),
('Planejamento TCC', 'Quadro de acompanhamento do trabalho de conclusao de curso.', 1);

INSERT INTO participantes (quadro_id, usuario_id, papel) VALUES
(1, 1, 'DONO'), (1, 2, 'MEMBRO'),
(2, 2, 'DONO'),
(3, 1, 'DONO'), (3, 2, 'MEMBRO');

INSERT INTO raias (quadro_id, nome, ordem) VALUES
(1, 'Desenvolvimento', 0), (1, 'Testes', 1), (1, 'Documentacao', 2),
(2, 'Geral', 0),
(3, 'Geral', 0);

INSERT INTO limites_wip (quadro_id, coluna, limite) VALUES
(1, 'A_FAZER', NULL), (1, 'FAZENDO', 2), (1, 'FEITO', NULL),
(2, 'A_FAZER', NULL), (2, 'FAZENDO', 3), (2, 'FEITO', NULL),
(3, 'A_FAZER', NULL), (3, 'FAZENDO', 2), (3, 'FEITO', NULL);

INSERT INTO cartoes (identificador, raia_id, nome, responsavel_id, data_limite, prioridade, descricao, coluna_atual, entrou_fazendo_em, entrou_feito_em) VALUES
('CARD-001', 1, 'Implementar login', 1, '2026-05-10', 'ALTA', 'Implementar tela e logica de autenticacao com JWT.', 'FEITO', '2026-05-01 09:00:00', '2026-05-03 17:00:00'),
('CARD-002', 2, 'Criar banco de dados', 2, '2026-05-12', 'ALTA', 'Modelar e criar o script SQL do banco de dados.', 'FAZENDO', '2026-05-02 10:00:00', NULL),
('CARD-003', 3, 'Documentar API', 2, '2026-05-15', 'MEDIA', 'Escrever documentacao dos endpoints REST.', 'A_FAZER', NULL, NULL);

INSERT INTO metricas (cartao_id, entrou_fazendo_em, entrou_feito_em, cycle_time_horas, lead_time_horas) VALUES
(1, '2026-05-01 09:00:00', '2026-05-03 17:00:00', 56.0, 56.0);

INSERT INTO historico_movimentacoes (cartao_id, usuario_id, tipo, origem, destino) VALUES
(1, 1, 'CRIACAO', NULL, 'A_FAZER'),
(1, 1, 'MOVER_COLUNA', 'A_FAZER', 'FAZENDO'),
(1, 1, 'MOVER_COLUNA', 'FAZENDO', 'FEITO'),
(2, 2, 'CRIACAO', NULL, 'A_FAZER'),
(2, 2, 'MOVER_COLUNA', 'A_FAZER', 'FAZENDO'),
(3, 2, 'CRIACAO', NULL, 'A_FAZER');

-- =====================================================================
-- 5. STORED PROCEDURES / FUNCTIONS PARA CALCULO DE METRICAS
-- =====================================================================

-- 5.1 Cycle time (horas) de um cartao especifico
CREATE OR REPLACE FUNCTION fn_calcular_cycle_time(p_cartao_id INTEGER)
RETURNS DOUBLE PRECISION AS $$
DECLARE
    v_inicio TIMESTAMP;
    v_fim TIMESTAMP;
BEGIN
    SELECT entrou_fazendo_em, entrou_feito_em INTO v_inicio, v_fim
    FROM cartoes WHERE id = p_cartao_id;

    IF v_inicio IS NULL OR v_fim IS NULL THEN
        RETURN NULL;
    END IF;

    RETURN ROUND(EXTRACT(EPOCH FROM (v_fim - v_inicio)) / 3600.0, 2);
END;
$$ LANGUAGE plpgsql;

-- 5.2 Lead time (horas) de um cartao especifico
CREATE OR REPLACE FUNCTION fn_calcular_lead_time(p_cartao_id INTEGER)
RETURNS DOUBLE PRECISION AS $$
DECLARE
    v_criacao TIMESTAMP;
    v_fim TIMESTAMP;
BEGIN
    SELECT created_at, entrou_feito_em INTO v_criacao, v_fim
    FROM cartoes WHERE id = p_cartao_id;

    IF v_fim IS NULL THEN
        RETURN NULL;
    END IF;

    RETURN ROUND(EXTRACT(EPOCH FROM (v_fim - v_criacao)) / 3600.0, 2);
END;
$$ LANGUAGE plpgsql;

-- 5.3 Throughput: cartoes concluidos em um quadro dentro de um periodo
CREATE OR REPLACE FUNCTION fn_calcular_throughput(p_quadro_id INTEGER, p_data_inicio TIMESTAMP, p_data_fim TIMESTAMP)
RETURNS INTEGER AS $$
DECLARE
    v_total INTEGER;
BEGIN
    SELECT COUNT(*) INTO v_total
    FROM cartoes c
    JOIN raias r ON r.id = c.raia_id
    WHERE r.quadro_id = p_quadro_id
      AND c.coluna_atual = 'FEITO'
      AND c.entrou_feito_em BETWEEN p_data_inicio AND p_data_fim;

    RETURN v_total;
END;
$$ LANGUAGE plpgsql;

-- 5.4 WIP atual: quantidade de cartoes por coluna em um quadro
CREATE OR REPLACE FUNCTION fn_calcular_wip_atual(p_quadro_id INTEGER, p_coluna VARCHAR)
RETURNS INTEGER AS $$
DECLARE
    v_total INTEGER;
BEGIN
    SELECT COUNT(*) INTO v_total
    FROM cartoes c
    JOIN raias r ON r.id = c.raia_id
    WHERE r.quadro_id = p_quadro_id
      AND c.coluna_atual = p_coluna;

    RETURN v_total;
END;
$$ LANGUAGE plpgsql;

-- 5.5 Trigger: atualiza automaticamente a tabela metricas quando um
-- cartao entra na coluna FEITO.
CREATE OR REPLACE FUNCTION trg_fn_atualizar_metricas()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.coluna_atual = 'FEITO' AND (OLD.coluna_atual IS DISTINCT FROM 'FEITO') THEN
        INSERT INTO metricas (cartao_id, entrou_fazendo_em, entrou_feito_em, cycle_time_horas, lead_time_horas)
        VALUES (
            NEW.id,
            NEW.entrou_fazendo_em,
            NEW.entrou_feito_em,
            fn_calcular_cycle_time(NEW.id),
            fn_calcular_lead_time(NEW.id)
        )
        ON CONFLICT (cartao_id) DO UPDATE SET
            entrou_fazendo_em = EXCLUDED.entrou_fazendo_em,
            entrou_feito_em = EXCLUDED.entrou_feito_em,
            cycle_time_horas = EXCLUDED.cycle_time_horas,
            lead_time_horas = EXCLUDED.lead_time_horas,
            updated_at = NOW();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_cartao_para_feito
AFTER UPDATE ON cartoes
FOR EACH ROW
EXECUTE FUNCTION trg_fn_atualizar_metricas();

-- =====================================================================
-- Exemplos de uso das funcoes:
-- SELECT fn_calcular_cycle_time(1);
-- SELECT fn_calcular_throughput(1, '2026-05-01', '2026-05-31');
-- SELECT fn_calcular_wip_atual(1, 'FAZENDO');
-- =====================================================================
