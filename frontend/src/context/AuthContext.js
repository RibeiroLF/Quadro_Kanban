import React, { createContext, useContext, useState } from 'react';
import * as authService from '../services/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(authService.usuarioAtual());

  async function entrar(email, senha) {
    const dadosUsuario = await authService.login(email, senha);
    setUsuario(dadosUsuario);
    return dadosUsuario;
  }

  async function registrar(nome, email, senha) {
    const dadosUsuario = await authService.cadastrar(nome, email, senha);
    setUsuario(dadosUsuario);
    return dadosUsuario;
  }

  function sair() {
    authService.logout();
    setUsuario(null);
  }

  return (
    <AuthContext.Provider value={{ usuario, entrar, registrar, sair }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
