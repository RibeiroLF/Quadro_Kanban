import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function QuadroList({ onAbrirQuadro }) {
  const [quadros, setQuadros] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [erro, setErro] = useState('');

  async function carregarQuadros() {
    setCarregando(true);
    const { data } = await api.get('/quadros');
    setQuadros(data);
    setCarregando(false);
  }

  useEffect(() => {
    carregarQuadros();
  }, []);

  async function criarQuadro(evento) {
    evento.preventDefault();
    setErro('');
    if (!nome.trim()) {
      setErro('Informe um nome para o quadro.');
      return;
    }
    try {
      await api.post('/quadros', { nome, descricao });
      setNome('');
      setDescricao('');
      setMostrarModal(false);
      carregarQuadros();
    } catch (e) {
      setErro(e.response?.data?.erro || 'Erro ao criar quadro.');
    }
  }

  return (
    <div className="container-pagina">
      <div className="cabecalho-pagina">
        <h2>Meus Quadros</h2>
        <button className="botao-primario" onClick={() => setMostrarModal(true)}>
          + Novo Quadro
        </button>
      </div>

      {carregando && <p>Carregando quadros...</p>}

      {!carregando && quadros.length === 0 && (
        <div className="estado-vazio">
          <p>Voce ainda nao tem nenhum quadro.</p>
          <button className="botao-primario" onClick={() => setMostrarModal(true)}>
            Criar meu primeiro quadro
          </button>
        </div>
      )}

      <div className="grade-quadros">
        {quadros.map((quadro) => (
          <div key={quadro.id} className="card-quadro" onClick={() => onAbrirQuadro(quadro)}>
            <h3>{quadro.nome}</h3>
            <p>{quadro.descricao || 'Sem descricao.'}</p>
            <span className={`selo-papel ${quadro.papel === 'DONO' ? 'dono' : 'membro'}`}>
              {quadro.papel === 'DONO' ? 'Dono' : 'Membro'}
            </span>
          </div>
        ))}
      </div>

      {mostrarModal && (
        <div className="overlay-modal" onClick={() => setMostrarModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Novo Quadro</h3>
            <form onSubmit={criarQuadro}>
              <label htmlFor="nomeQuadro">Nome do quadro</label>
              <input
                id="nomeQuadro"
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex: Projeto de Software"
                required
              />

              <label htmlFor="descQuadro">Descricao</label>
              <textarea
                id="descQuadro"
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="Descreva o objetivo deste quadro"
                rows={3}
              />

              {erro && <div className="mensagem-erro">{erro}</div>}

              <div className="acoes-modal">
                <button type="button" className="botao-secundario" onClick={() => setMostrarModal(false)}>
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
    </div>
  );
}
