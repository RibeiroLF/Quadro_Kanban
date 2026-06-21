import React, { useState } from 'react';

const COLUNAS = [
  { valor: 'A_FAZER', rotulo: 'A Fazer' },
  { valor: 'FAZENDO', rotulo: 'Fazendo' },
  { valor: 'FEITO', rotulo: 'Feito' },
];

export default function CartaoModal({ cartao, raias, membros, onClose, onSalvar, onExcluir, onMoverColuna, onMoverRaia }) {
  const [nome, setNome] = useState(cartao.nome);
  const [responsavelId, setResponsavelId] = useState(cartao.responsavelId || '');
  const [dataLimite, setDataLimite] = useState(cartao.dataLimite || '');
  const [prioridade, setPrioridade] = useState(cartao.prioridade);
  const [descricao, setDescricao] = useState(cartao.descricao || '');
  const [erro, setErro] = useState('');

  async function salvar() {
    setErro('');
    try {
      await onSalvar(cartao.id, {
        nome,
        responsavelId: responsavelId || null,
        dataLimite: dataLimite || null,
        prioridade,
        descricao,
      });
      onClose();
    } catch (e) {
      setErro(e.response?.data?.erro || 'Erro ao salvar cartao.');
    }
  }

  async function excluir() {
    if (window.confirm(`Excluir o cartao "${cartao.nome}"? Esta acao nao pode ser desfeita.`)) {
      await onExcluir(cartao.id);
      onClose();
    }
  }

  async function moverColuna(novaColuna) {
    setErro('');
    try {
      await onMoverColuna(cartao.id, novaColuna);
    } catch (e) {
      setErro(e.response?.data?.erro || 'Erro ao mover cartao.');
    }
  }

  async function moverRaia(novaRaiaId) {
    setErro('');
    try {
      await onMoverRaia(cartao.id, novaRaiaId);
    } catch (e) {
      setErro(e.response?.data?.erro || 'Erro ao mover cartao de raia.');
    }
  }

  return (
    <div className="overlay-modal" onClick={onClose}>
      <div className="modal modal-cartao" onClick={(e) => e.stopPropagation()}>
        <div className="cabecalho-modal-cartao">
          <span className="cartao-id">{cartao.identificador}</span>
          <button className="botao-fechar" onClick={onClose}>
            x
          </button>
        </div>

        <label htmlFor="nomeCartao">Nome</label>
        <input id="nomeCartao" value={nome} onChange={(e) => setNome(e.target.value)} />

        <div className="linha-campos">
          <div>
            <label htmlFor="responsavel">Responsavel</label>
            <select id="responsavel" value={responsavelId} onChange={(e) => setResponsavelId(e.target.value)}>
              <option value="">Sem responsavel</option>
              {membros.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nome}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="dataLimite">Data limite</label>
            <input
              id="dataLimite"
              type="date"
              value={dataLimite || ''}
              onChange={(e) => setDataLimite(e.target.value)}
            />
          </div>
        </div>

        <div className="linha-campos">
          <div>
            <label htmlFor="prioridade">Prioridade</label>
            <select id="prioridade" value={prioridade} onChange={(e) => setPrioridade(e.target.value)}>
              <option value="BAIXA">Baixa</option>
              <option value="MEDIA">Media</option>
              <option value="ALTA">Alta</option>
            </select>
          </div>
          <div>
            <label htmlFor="coluna">Coluna</label>
            <select id="coluna" value={cartao.colunaAtual} onChange={(e) => moverColuna(e.target.value)}>
              {COLUNAS.map((c) => (
                <option key={c.valor} value={c.valor}>
                  {c.rotulo}
                </option>
              ))}
            </select>
          </div>
        </div>

        <label htmlFor="raiaDestino">Raia</label>
        <select id="raiaDestino" value={cartao.raiaId} onChange={(e) => moverRaia(Number(e.target.value))}>
          {raias.map((r) => (
            <option key={r.id} value={r.id}>
              {r.nome}
            </option>
          ))}
        </select>

        <label htmlFor="descricao">Descricao</label>
        <textarea
          id="descricao"
          rows={4}
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
        />

        {erro && <div className="mensagem-erro">{erro}</div>}

        <div className="acoes-modal">
          <button className="botao-link perigo" onClick={excluir}>
            Excluir
          </button>
          <div>
            <button className="botao-secundario" onClick={onClose}>
              Cancelar
            </button>
            <button className="botao-primario" onClick={salvar}>
              Salvar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
