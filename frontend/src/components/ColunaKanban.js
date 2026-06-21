import React from 'react';

const NOMES_COLUNA = {
  A_FAZER: 'A Fazer',
  FAZENDO: 'Fazendo',
  FEITO: 'Feito',
};

export default function ColunaKanban({ coluna, cartoes, limite, onSoltarCartao, onAbrirCartao }) {
  const total = cartoes.length;
  const excedeu = limite !== null && limite !== undefined && total > limite;

  function handleDragOver(evento) {
    evento.preventDefault();
  }

  function handleDrop(evento) {
    evento.preventDefault();
    const cartaoId = evento.dataTransfer.getData('cartaoId');
    const raiaId = evento.dataTransfer.getData('raiaId');
    if (cartaoId) {
      onSoltarCartao(Number(cartaoId), Number(raiaId), coluna);
    }
  }

  return (
    <div
      className={`coluna-kanban ${excedeu ? 'coluna-excedida' : ''}`}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <div className="coluna-cabecalho">
        <span>{NOMES_COLUNA[coluna]}</span>
        <span className="contador-coluna">
          {total}{limite !== null && limite !== undefined ? ` / ${limite}` : ''}
        </span>
      </div>

      <div className="coluna-corpo">
        {cartoes.map((cartao) => (
          <div
            key={cartao.id}
            className={`cartao-kanban prioridade-${cartao.prioridade.toLowerCase()}`}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData('cartaoId', cartao.id);
              e.dataTransfer.setData('raiaId', cartao.raiaId);
            }}
            onClick={() => onAbrirCartao(cartao)}
          >
            <div className="cartao-topo">
              <span className="cartao-id">{cartao.identificador}</span>
              <span className={`selo-prioridade ${cartao.prioridade.toLowerCase()}`}>
                {cartao.prioridade}
              </span>
            </div>
            <p className="cartao-nome">{cartao.nome}</p>
            <div className="cartao-rodape">
              <span>{cartao.responsavel ? cartao.responsavel.nome : 'Sem responsavel'}</span>
              {cartao.dataLimite && <span>{cartao.dataLimite}</span>}
            </div>
          </div>
        ))}
        {cartoes.length === 0 && <p className="coluna-vazia">Sem cartoes</p>}
      </div>
    </div>
  );
}
