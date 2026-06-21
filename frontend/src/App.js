import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/Login';
import Cadastro from './components/Cadastro';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import QuadroDetail from './components/QuadroDetail';
import MetricasDashboard from './components/MetricasDashboard';

function AppInterno() {
  const { usuario } = useAuth();
  const [telaAuth, setTelaAuth] = useState('login');
  const [tela, setTela] = useState('dashboard');
  const [quadroSelecionado, setQuadroSelecionado] = useState(null);

  if (!usuario) {
    return telaAuth === 'login' ? (
      <Login onIrParaCadastro={() => setTelaAuth('cadastro')} />
    ) : (
      <Cadastro onIrParaLogin={() => setTelaAuth('login')} />
    );
  }

  function abrirQuadro(quadro) {
    setQuadroSelecionado(quadro);
    setTela('quadro');
  }

  function navegar(destino) {
    if (destino === 'dashboard') {
      setQuadroSelecionado(null);
    }
    setTela(destino);
  }

  function aoExcluirQuadro() {
    setQuadroSelecionado(null);
    setTela('dashboard');
  }

  return (
    <div className="app">
      <Navbar tela={tela} onNavegar={navegar} quadroSelecionado={quadroSelecionado} />

      {tela === 'dashboard' && <Dashboard onAbrirQuadro={abrirQuadro} />}

      {tela === 'quadro' && quadroSelecionado && (
        <QuadroDetail quadroId={quadroSelecionado.id} onQuadroExcluido={aoExcluirQuadro} />
      )}

      {tela === 'metricas' && quadroSelecionado && (
        <MetricasDashboard quadroId={quadroSelecionado.id} />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppInterno />
    </AuthProvider>
  );
}
