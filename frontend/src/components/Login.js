import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Login({ onIrParaCadastro }) {
  const { entrar } = useAuth();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function handleSubmit(evento) {
    evento.preventDefault();
    setErro('');
    setCarregando(true);
    try {
      await entrar(email, senha);
    } catch (e) {
      setErro(e.response?.data?.erro || 'Nao foi possivel entrar. Verifique suas credenciais.');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="tela-auth">
      <div className="cartao-auth">
        <h1>Sistema de Gestao Kanban</h1>
        <p className="subtitulo">Entre com sua conta para continuar</p>

        <form onSubmit={handleSubmit}>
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
            placeholder="********"
            required
          />

          {erro && <div className="mensagem-erro">{erro}</div>}

          <button type="submit" className="botao-primario" disabled={carregando}>
            {carregando ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <p className="rodape-auth">
          Ainda nao tem conta?{' '}
          <button className="link-botao" onClick={onIrParaCadastro}>
            Cadastre-se
          </button>
        </p>

        <p className="dica-teste">
          Conta de teste: diego@teste.com / 123456
        </p>
      </div>
    </div>
  );
}
