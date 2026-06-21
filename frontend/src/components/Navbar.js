import React from 'react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ tela, onNavegar, quadroSelecionado }) {
  const { usuario, sair } = useAuth();

  return (
    <header className="navbar">
      <div className="navbar-marca" onClick={() => onNavegar('dashboard')}>
        Kanban ESW
      </div>

      <nav className="navbar-links">
        <button
          className={tela === 'dashboard' ? 'ativo' : ''}
          onClick={() => onNavegar('dashboard')}
        >
          Meus Quadros
        </button>
        {quadroSelecionado && (
          <>
            <button
              className={tela === 'quadro' ? 'ativo' : ''}
              onClick={() => onNavegar('quadro')}
            >
              {quadroSelecionado.nome}
            </button>
            <button
              className={tela === 'metricas' ? 'ativo' : ''}
              onClick={() => onNavegar('metricas')}
            >
              Metricas
            </button>
          </>
        )}
      </nav>

      <div className="navbar-usuario">
        <span>{usuario?.nome}</span>
        <button className="botao-secundario" onClick={sair}>
          Sair
        </button>
      </div>
    </header>
  );
}
