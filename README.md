# FinTrack – Sistema de Gestão Financeira Pessoal

FinTrack é um sistema web de gestão financeira pessoal, desenvolvido em **PHP**, **MySQL**, **HTML**, **CSS** e **JavaScript**.

O objetivo é permitir que o utilizador:
- controle as suas **contas financeiras** (carteira, banco, cartão, etc.),
- registe **movimentos** de receita e despesa,
- visualize um **resumo** dos seus saldos,
- veja uma **taxa de câmbio** atualizada (via API externa),
- exporte os seus movimentos para **CSV**,
- e faça a gestão da sua conta (incluindo recuperação de senha).

O sistema inclui também uma área de **administração** para gestão de utilizadores, tema **claro/escuro** e interface em **Português/Inglês**.

---

## ✨ Funcionalidades

### Autenticação e Gestão de Utilizadores

- Registo de utilizador (nome, email, senha)
- Login e Logout com sessões PHP
- Recuperação de senha com token (pedido + redefinição)
- Tipos de utilizador:
  - **normal**
  - **admin**

### Contas Financeiras

- Cada utilizador pode ter várias **contas**:
  - Carteira
  - Conta Corrente
  - Poupança
  - Cartão de Crédito
  - Outro
- Para cada conta:
  - nome,
  - tipo,
  - moeda (ex.: EUR, USD),
  - saldo inicial.
- CRUD completo:
  - criar,
  - editar (incluindo saldo inicial),
  - apagar (apaga também movimentos associados, via FK).

### Movimentos Financeiros

- Registo de **receitas** e **despesas**:
  - conta associada,
  - data,
  - tipo (receita/despesa),
  - categoria (ex.: Salário, Renda, Alimentação),
  - descrição (opcional),
  - valor.
- Lista dos últimos movimentos:
  - agrupados com conta, tipo, categoria, valor e moeda.
- Possibilidade de apagar movimentos.

### Resumo financeiro e API externa de câmbio

- Cartão de **Saldo agregado**:
  - soma dos saldos iniciais de todas as contas.
- Cartão de **Taxa de câmbio**:
  - integração com API externa de câmbio (exchangerate.host),
  - mostra algo como `1 EUR = 1.10 USD` (aprox.),
  - caso a API externa falhe, é usado um valor de fallback para o sistema não “quebrar”.

### Exportação de dados

- Botão **“Exportar CSV”** na secção de movimentos:
  - gera um ficheiro `movimentos_YYYY-MM-DD.csv`,
  - contém: data, conta, tipo, categoria, descrição, valor e moeda.

### Área de Administração

- Apenas utilizadores com `tipo_utilizador = 'admin'`.
- Funcionalidades:
  - listar todos os utilizadores,
  - ver id, nome, email, tipo e data de registo,
  - alterar o tipo de utilizador:
    - **“Tornar Admin” / “Tornar Normal”**.
- Proteção no backend: endpoints de admin verificam sessão e tipo de utilizador.

### Interface e UX

- UI em estilo **dashboard financeiro** (inspirado em apps de fintech):
  - cabeçalho com logo, navegação (Dashboard, Admin), seletor de tema e idioma, user info, logout;
  - cartões para saldo e câmbio;
  - secções claras para contas e movimentos.
- Páginas de autenticação (login, registo, recuperação de senha) com layout consistente e profissional.

### Tema Claro/Escuro

- Botão de alternância (ícones 🌙/☀️) presente no cabeçalho.
- Implementado com:
  - variáveis CSS em `:root` e `[data-theme="light"]`,
  - ficheiro `theme.js` que:
    - lê/escreve o tema em `localStorage`,
    - atualiza o atributo `data-theme` na tag `<html>`.

### Multi-idioma (PT / EN)

- Textos marcados com `data-i18n` no HTML.
- Ficheiro `lang.js` com dicionário:
  - `translations.pt` (Português),
  - `translations.en` (Inglês).
- Seletor de idioma `<select id="lang-select">`:
  - ao mudar, grava o idioma em `localStorage` e reaplica as traduções.

---

## 🧱 Arquitetura do Projeto

```bash
gestao_financeira/
├── backend/
│   ├── api/
│   │   ├── contas_apagar.php
│   │   ├── contas_atualizar.php
│   │   ├── contas_criar.php
│   │   ├── contas_listar.php
│   │   ├── movimentos_apagar.php
│   │   ├── movimentos_criar.php
│   │   ├── movimentos_listar.php
│   │   ├── cambio.php
│   │   ├── exportar_movimentos_csv.php
│   │   ├── admin_utilizadores.php
│   │   ├── pedido_recuperacao.php
│   │   ├── redefinir_senha.php
│   │   ├── registar.php
│   │   ├── login.php
│   │   ├── logout.php
│   │   └── verificar_sessao.php
│   └── config/
│       └── db.php
├── frontend/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── admin.js
│   │   ├── esq ueci_senha.js
│   │   ├── lang.js
│   │   ├── login.js
│   │   ├── main.js
│   │   ├── redefinir_senha.js
│   │   ├── registo.js
│   │   └── theme.js
│   ├── admin.html
│   ├── esq ueci_senha.html
│   ├── index.html
│   ├── login.html
│   ├── redefinir_senha.html
│   └── registo.html
├── sql/
│   └── schema.sql
├── .gitignore
└── README.md