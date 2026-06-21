import api from './api';

export async function login(email, senha) {
  const { data } = await api.post('/auth/login', { email, senha });
  localStorage.setItem('kanban_token', data.token);
  localStorage.setItem('kanban_usuario', JSON.stringify(data.usuario));
  return data.usuario;
}

export async function cadastrar(nome, email, senha) {
  const { data } = await api.post('/auth/cadastro', { nome, email, senha });
  localStorage.setItem('kanban_token', data.token);
  localStorage.setItem('kanban_usuario', JSON.stringify(data.usuario));
  return data.usuario;
}

export function logout() {
  localStorage.removeItem('kanban_token');
  localStorage.removeItem('kanban_usuario');
}

export function usuarioAtual() {
  const dados = localStorage.getItem('kanban_usuario');
  return dados ? JSON.parse(dados) : null;
}

export function estaAutenticado() {
  return !!localStorage.getItem('kanban_token');
}
