# Regras do Projeto - Portal Catequista

Este documento define as diretrizes e padrões para o desenvolvimento do projeto **Portal Catequista**.

## 🚀 Arquitetura e Tech Stack
-   **Frontend**: React + Vite (TypeScript).
-   **Estilo**: Tailwind CSS (Design Premium, Glassmorphism).
-   **Banco de Dados**: PostgreSQL, conexão via variável de ambiente `DATABASE_URL`.
-   **Deploy**: Realizado via **Easypanel**. Variáveis de ambiente configuradas no painel.

## 🕒 Fuso Horário
-   A aplicação deve operar sempre no fuso horário **GMT-3** (Brasília).
-   Toda exibição e manipulação de datas deve respeitar este fuso.

## 🔑 Segurança e Credenciais
-   **Variáveis de Ambiente**: Nunca hardcodar credenciais. Use `.env` localmente.
-   **Admin**: Credenciais para acesso administrativo definidas por `ADMIN_EMAIL` e `ADMIN_PASSWORD`.
-   **GitHub Sync**: Toda alteração deve ser enviada para o repositório `portaldocatequista/new2026`.

## 📦 Deploy (Easypanel)
-   O deploy é automático via Easypanel ao detectar mudanças no repositório.
-   O `Dockerfile` na raiz deve ser mantido atualizado para garantir o ambiente de produção.

## 🐙 Fluxo de Trabalho e Git
-   **Repositório Privado**: [portaldocatequista/new2026](https://github.com/portaldocatequista/new2026).
-   **Sincronização**: Toda e qualquer alteração realizada deve ser enviada (push) para o repositório remoto imediatamente.
-   **Cuidado**: Não expor tokens ou chaves secretas no histórico de commits fora das variáveis de ambiente.

## 📝 Padrões de Código
-   **Componentização**: Mantenha os componentes pequenos, puros e focados.
-   **Hooks**: Extraia a lógica de domínio para hooks customizados.
-   **Tipagem**: Uso obrigatório de TypeScript rigoroso para garantir estabilidade.

---
*Este documento é a fonte de verdade para o comportamento da IA neste projeto.*

