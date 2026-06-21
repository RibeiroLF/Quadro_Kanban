import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Cadastro({ onIrParaLogin }) {
  const { registrar } = useAuth();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function handleSubmit(evento) {
    evento.preventDefault();
    setErro('');

    if (senha.length < 6) {
      setErro('A senha deve ter no minimo 6 caracteres.');
      return;
    }

    setCarregando(true);
    try {
      await registrar(nome, email, senha);
    } catch (e) {
      setErro(e.response?.data?.erro || 'Nao foi possivel concluir o cadastro.');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="tela-auth">
      <div className="cartao-auth">
        <h1>Criar conta</h1>
        <p className="subtitulo">Cadastre-se para comecar a usar o sistema</p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="nome">Nome</label>
          <input
            id="nome"
            type="text"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Seu nome completo"
            required
          />

          <label htmlFor="email">E-mail</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seu@email.com"
            required
          />

          <label htmlFor="senha">Senha</label>
          <input
            id="senha"
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            placeholder="Minimo 6 caracteres"
            required
          />

          {erro && <div className="mensagem-erro">{erro}</div>}

          <button type="submit" className="botao-primario" disabled={carregando}>
            {carregando ? 'Criando conta...' : 'Criar conta'}
          </button>
        </form>

        <p className="rodape-auth">
          Ja tem conta?{' '}
          <button className="link-botao" onClick={onIrParaLogin}>
            Entrar
          </button>
        </p>
      </div>
    </div>
  );
}
