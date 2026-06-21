#!/usr/bin/env python3
"""
Script de apoio para instalar dependencias e executar o Sistema de Gestao
Kanban (backend Node/Express + frontend React) com um unico comando.

O sistema em si e escrito em JavaScript (Node.js no backend, React no
front-end), conforme especificado no trabalho. Este script Python e apenas
um utilitario de conveniencia para automatizar os passos de instalacao e
inicializacao descritos no README.md, e nao substitui o codigo-fonte das
duas aplicacoes.

Uso:
    python run.py setup     -> instala as dependencias (backend e frontend)
    python run.py seed      -> popula o banco com dados de teste
    python run.py start     -> inicia backend e frontend juntos
    python run.py           -> equivalente a "setup" seguido de "start"
"""

import os
import shutil
import subprocess
import sys
import time

RAIZ = os.path.dirname(os.path.abspath(__file__))
BACKEND = os.path.join(RAIZ, "backend")
FRONTEND = os.path.join(RAIZ, "frontend")


def npm_disponivel():
    return shutil.which("npm") is not None


def executar(comando, cwd):
    print(f"\n>>> [{os.path.basename(cwd)}] {' '.join(comando)}")
    resultado = subprocess.run(comando, cwd=cwd, shell=(os.name == "nt"))
    if resultado.returncode != 0:
        print(f"Comando falhou com codigo {resultado.returncode}: {' '.join(comando)}")
        sys.exit(resultado.returncode)


def preparar_env():
    env_path = os.path.join(BACKEND, ".env")
    exemplo_path = os.path.join(BACKEND, ".env.example")
    if not os.path.exists(env_path) and os.path.exists(exemplo_path):
        shutil.copyfile(exemplo_path, env_path)
        print(f"Arquivo {env_path} criado a partir do .env.example. Revise as credenciais do banco antes de continuar.")


def setup():
    if not npm_disponivel():
        print("npm nao foi encontrado no PATH. Instale o Node.js (>= 18) antes de continuar.")
        sys.exit(1)

    preparar_env()
    executar(["npm", "install"], BACKEND)
    executar(["npm", "install"], FRONTEND)
    print("\nInstalacao concluida.")


def seed():
    executar(["npm", "run", "seed"], BACKEND)


def iniciar_processo(comando, cwd, rotulo):
    print(f"Iniciando {rotulo}...")
    return subprocess.Popen(comando, cwd=cwd, shell=(os.name == "nt"))


def start():
    if not (os.path.isdir(os.path.join(BACKEND, "node_modules")) and
            os.path.isdir(os.path.join(FRONTEND, "node_modules"))):
        print("Dependencias nao instaladas. Execute 'python run.py setup' primeiro.")
        sys.exit(1)

    preparar_env()

    processos = []
    try:
        processos.append(iniciar_processo(["npm", "start"], BACKEND, "backend (porta 3001)"))
        time.sleep(2)
        processos.append(iniciar_processo(["npm", "start"], FRONTEND, "frontend (porta 3000)"))

        print("\nBackend e frontend iniciados. Pressione Ctrl+C para encerrar ambos.\n")
        for processo in processos:
            processo.wait()
    except KeyboardInterrupt:
        print("\nEncerrando processos...")
    finally:
        for processo in processos:
            if processo.poll() is None:
                processo.terminate()


def main():
    comando = sys.argv[1] if len(sys.argv) > 1 else "all"

    if comando == "setup":
        setup()
    elif comando == "seed":
        seed()
    elif comando == "start":
        start()
    elif comando == "all":
        setup()
        start()
    else:
        print(__doc__)
        sys.exit(1)


if __name__ == "__main__":
    main()
