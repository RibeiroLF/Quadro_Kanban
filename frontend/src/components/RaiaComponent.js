import React, { useState } from 'react';
import ColunaKanban from './ColunaKanban';

const COLUNAS = ['A_FAZER', 'FAZENDO', 'FEITO'];

export default function RaiaComponent({
  raia,
  limitesWip,
  onMoverCartao,
  onAbrirCartao,
  onNovoCartao,
  onEditarRaia,
  onExcluirRaia,
}) {
  const [editando, setEditando] = useState(false);
  const [nomeEdicao, setNomeEdicao] = useState(raia.nome);

  function cartoesDaColuna(coluna) {
    return (raia.cartoes || []).filter((c) => c.colunaAtual === coluna);
  }

  function limiteDaColuna(coluna) {
    const config = (limitesWip || []).find((l) => l.coluna === coluna);
    return config ? config.limite : null;
  }

  function salvarNome() {
    if (nomeEdicao.trim() && nomeEdicao !== raia.nome) {
      onEditarRaia(raia.id, nomeEdicao.trim());
    }
    setEditando(false);
  }

  return (
    <div className="raia">
      <div className="raia-cabecalho">
        {editando ? (
          <input
            className="input-edicao-raia"
            value={nomeEdicao}
            autoFocus
            onChange={(e) => setNomeEdicao(e.target.value)}
            onBlur={salvarNome}
            onKeyDown={(e) => e.key === 'Enter' && salvarNome()}
          />
        ) : (
          <h4 onClick={() => setEditando(true)} title="Clique para renomear">
            {raia.nome}
          </h4>
        )}

        <div className="raia-acoes">
          <button className="botao-link" onClick={() => onNovoCartao(raia.id)}>
            + Cartao
          </button>
          <button className="botao-link perigo" onClick={() => onExcluirRaia(raia.id)}>
            Excluir raia
          </button>
        </div>
      </div>

      <div className="raia-colunas">
        {COLUNAS.map((coluna) => (
          <ColunaKanban
            key={coluna}
            coluna={coluna}
            cartoes={cartoesDaColuna(coluna)}
            limite={limiteDaColuna(coluna)}
            onSoltarCartao={(cartaoId, raiaOrigemId, colunaDestino) =>
              onMoverCartao(cartaoId, raiaOrigemId, raia.id, colunaDestino)
            }
            onAbrirCartao={onAbrirCartao}
          />
        ))}
      </div>
    </div>
  );
}
