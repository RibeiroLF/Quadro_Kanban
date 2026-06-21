import React, { useEffect, useState } from 'react';
import api from '../services/api';
import RaiaComponent from './RaiaComponent';
import CartaoModal from './CartaoModal';

export default function QuadroDetail({ quadroId, onQuadroExcluido }) {
  const [quadro, setQuadro] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [cartaoSelecionado, setCartaoSelecionado] = useState(null);
  const [mostrarConfig, setMostrarConfig] = useState(false);
  const [mostrarNovaRaia, setMostrarNovaRaia] = useState(false);
  const [nomeNovaRaia, setNomeNovaRaia] = useState('');
  const [raiaParaNovoCartao, setRaiaParaNovoCartao] = useState(null);
  const [nomeNovoCartao, setNomeNovoCartao] = useState('');
  const [emailConvite, setEmailConvite] = useState('');
  const [mensagem, setMensagem] = useState('');

  async function carregarQuadro() {
    const { data } = await api.get(`/quadros/${quadroId}`);
    setQuadro(data);
    setCarregando(false);
  }

  useEffect(() => {
    carregarQuadro();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quadroId]);

  function avisar(texto) {
    setMensagem(texto);
    setTimeout(() => setMensagem(''), 4000);
  }

  async function moverCartao(cartaoId, raiaOrigemId, raiaDestinoId, colunaDestino) {
    try {
      if (raiaOrigemId !== raiaDestinoId) {
        await api.put(`/cartoes/${cartaoId}/mover-raia`, { raiaDestinoId });
      }
      await api.put(`/cartoes/${cartaoId}/mover-coluna`, { colunaDestino });
      await carregarQuadro();
    } catch (e) {
      avisar(e.response?.data?.erro || 'Nao foi possivel mover o cartao.');
    }
  }

  async function criarRaia(evento) {
    evento.preventDefault();
    if (!nomeNovaRaia.trim()) return;
    await api.post(`/quadros/${quadroId}/raias`, { nome: nomeNovaRaia.trim() });
    setNomeNovaRaia('');
    setMostrarNovaRaia(false);
    carregarQuadro();
  }

  async function editarRaia(raiaId, nome) {
    await api.put(`/raias/${raiaId}`, { nome });
    carregarQuadro();
  }

  async function excluirRaia(raiaId) {
    if (!window.confirm('Excluir esta raia?')) return;
    try {
      await api.delete(`/raias/${raiaId}`);
      carregarQuadro();
    } catch (e) {
      const erro = e.response?.data?.erro;
      if (e.response?.status === 409 && window.confirm(`${erro}\n\nDeseja excluir mesmo assim, removendo todos os cartoes desta raia?`)) {
        await api.delete(`/raias/${raiaId}?forcar=true`);
        carregarQuadro();
      } else if (erro) {
        avisar(erro);
      }
    }
  }

  async function criarCartao(evento) {
    evento.preventDefault();
    if (!nomeNovoCartao.trim() || !raiaParaNovoCartao) return;
    await api.post(`/raias/${raiaParaNovoCartao}/cartoes`, { nome: nomeNovoCartao.trim() });
    setNomeNovoCartao('');
    setRaiaParaNovoCartao(null);
    carregarQuadro();
  }

  async function salvarCartao(id, dados) {
    await api.put(`/cartoes/${id}`, dados);
    await carregarQuadro();
  }

  async function excluirCartao(id) {
    await api.delete(`/cartoes/${id}`);
    await carregarQuadro();
  }

  async function moverColunaCartao(id, coluna) {
    await api.put(`/cartoes/${id}/mover-coluna`, { colunaDestino: coluna });
    await carregarQuadro();
    setCartaoSelecionado((atual) => (atual ? { ...atual, colunaAtual: coluna } : atual));
  }

  async function moverRaiaCartao(id, raiaId) {
    await api.put(`/cartoes/${id}/mover-raia`, { raiaDestinoId: raiaId });
    await carregarQuadro();
    setCartaoSelecionado((atual) => (atual ? { ...atual, raiaId } : atual));
  }

  async function configurarLimite(coluna, limite) {
    await api.put(`/quadros/${quadroId}/limite-wip`, {
      coluna,
      limite: limite === '' ? null : Number(limite),
    });
    carregarQuadro();
  }

  async function convidarMembro(evento) {
    evento.preventDefault();
    if (!emailConvite.trim()) return;
    try {
      await api.post(`/quadros/${quadroId}/membros`, { email: emailConvite.trim() });
      setEmailConvite('');
      avisar('Usuario convidado com sucesso.');
      carregarQuadro();
    } catch (e) {
      avisar(e.response?.data?.erro || 'Nao foi possivel convidar este usuario.');
    }
  }

  async function removerMembro(usuarioId) {
    if (!window.confirm('Remover este membro do quadro?')) return;
    await api.delete(`/quadros/${quadroId}/membros/${usuarioId}`);
    carregarQuadro();
  }

  async function excluirQuadro() {
    if (!window.confirm(`Excluir o quadro "${quadro.nome}"? Esta acao nao pode ser desfeita.`)) return;
    await api.delete(`/quadros/${quadroId}`);
    onQuadroExcluido();
  }

  if (carregando || !quadro) {
    return <div className="container-pagina">Carregando quadro...</div>;
  }

  return (
    <div className="container-pagina">
      <div className="cabecalho-pagina">
        <div>
          <h2>{quadro.nome}</h2>
          <p className="descricao-quadro">{quadro.descricao}</p>
        </div>
        <div className="acoes-cabecalho">
          <button className="botao-secundario" onClick={() => setMostrarNovaRaia(true)}>
            + Raia
          </button>
          <button className="botao-secundario" onClick={() => setMostrarConfig(true)}>
            Configuracoes
          </button>
        </div>
      </div>

      {mensagem && <div className="aviso-flutuante">{mensagem}</div>}

      <div className="lista-raias">
        {quadro.raias.map((raia) => (
          <RaiaComponent
            key={raia.id}
            raia={raia}
            limitesWip={quadro.limitesWip}
            onMoverCartao={moverCartao}
            onAbrirCartao={setCartaoSelecionado}
            onNovoCartao={(raiaId) => setRaiaParaNovoCartao(raiaId)}
            onEditarRaia={editarRaia}
            onExcluirRaia={excluirRaia}
          />
        ))}
      </div>

      {mostrarNovaRaia && (
        <div className="overlay-modal" onClick={() => setMostrarNovaRaia(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Nova Raia</h3>
            <form onSubmit={criarRaia}>
              <label htmlFor="nomeRaia">Nome da raia</label>
              <input
                id="nomeRaia"
                value={nomeNovaRaia}
                onChange={(e) => setNomeNovaRaia(e.target.value)}
                placeholder="Ex: Desenvolvimento"
                autoFocus
                required
              />
              <div className="acoes-modal">
                <button type="button" className="botao-secundario" onClick={() => setMostrarNovaRaia(false)}>
                  Cancelar
                </button>
                <button type="submit" className="botao-primario">
                  Criar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {raiaParaNovoCartao && (
        <div className="overlay-modal" onClick={() => setRaiaParaNovoCartao(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Novo Cartao</h3>
            <form onSubmit={criarCartao}>
              <label htmlFor="nomeCartaoNovo">Nome do cartao</label>
              <input
                id="nomeCartaoNovo"
                value={nomeNovoCartao}
                onChange={(e) => setNomeNovoCartao(e.target.value)}
                placeholder="Ex: Implementar tela de login"
                autoFocus
                required
              />
              <p className="dica-campo">
                O cartao sera criado na coluna "A Fazer". Os demais campos podem ser preenchidos depois, ao abrir o cartao.
              </p>
              <div className="acoes-modal">
                <button type="button" className="botao-secundario" onClick={() => setRaiaParaNovoCartao(null)}>
                  Cancelar
                </button>
                <button type="submit" className="botao-primario">
                  Criar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {cartaoSelecionado && (
        <CartaoModal
          cartao={cartaoSelecionado}
          raias={quadro.raias}
          membros={quadro.membros}
          onClose={() => setCartaoSelecionado(null)}
          onSalvar={salvarCartao}
          onExcluir={excluirCartao}
          onMoverColuna={moverColunaCartao}
          onMoverRaia={moverRaiaCartao}
        />
      )}

      {mostrarConfig && (
        <div className="overlay-modal" onClick={() => setMostrarConfig(false)}>
          <div className="modal modal-config" onClick={(e) => e.stopPropagation()}>
            <h3>Configuracoes do Quadro</h3>

            <h4>Limites de WIP por coluna</h4>
            <div className="config-limites">
              {['A_FAZER', 'FAZENDO', 'FEITO'].map((coluna) => {
                const config = quadro.limitesWip.find((l) => l.coluna === coluna);
                return (
                  <div key={coluna} className="linha-limite">
                    <span>{coluna.replace('_', ' ')}</span>
                    <input
                      type="number"
                      min="0"
                      placeholder="Sem limite"
                      defaultValue={config?.limite ?? ''}
                      onBlur={(e) => configurarLimite(coluna, e.target.value)}
                    />
                  </div>
                );
              })}
            </div>

            <h4>Membros</h4>
            <ul className="lista-membros">
              {quadro.membros.map((m) => (
                <li key={m.id}>
                  <span>
                    {m.nome} ({m.Participante?.papel || 'MEMBRO'})
                  </span>
                  {m.Participante?.papel !== 'DONO' && (
                    <button className="botao-link perigo" onClick={() => removerMembro(m.id)}>
                      Remover
                    </button>
                  )}
                </li>
              ))}
            </ul>

            <form onSubmit={convidarMembro} className="form-convite">
              <input
                type="email"
                placeholder="email do usuario a convidar"
                value={emailConvite}
                onChange={(e) => setEmailConvite(e.target.value)}
              />
              <button type="submit" className="botao-secundario">
                Convidar
              </button>
            </form>

            <div className="acoes-modal">
              <button className="botao-link perigo" onClick={excluirQuadro}>
                Excluir quadro
              </button>
              <button className="botao-primario" onClick={() => setMostrarConfig(false)}>
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
