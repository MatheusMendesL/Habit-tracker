# Habit Tracker

[🇺🇸 Read in English](README.md)

Uma plataforma escalável de gerenciamento de hábitos e rotinas, construída em Go com arquitetura de microsserviços.

O projeto começa como um habit tracker pessoal e é pensado para evoluir para uma plataforma de produtividade social e empresarial, onde usuários podem gerenciar hábitos e rotinas individualmente ou dentro de grupos.


<p align="center">
  <img src="docs/demo.gif" alt="Demonstração do Habitflow: login, check-in diário, rotinas, novo hábito, histórico, comunidade e modo escuro" width="860">
</p>

<table>
  <tr>
    <td><img src="docs/screenshots/dashboard-light.png" alt="Painel, tema claro"></td>
    <td><img src="docs/screenshots/dashboard-dark.png" alt="Painel, tema escuro"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/habits.png" alt="Hábitos e rotinas"></td>
    <td><img src="docs/screenshots/history-dark.png" alt="Histórico, tema escuro"></td>
  </tr>
</table>

<p align="center">
  <img src="docs/screenshots/login.png" alt="Login" width="560">
  <img src="docs/screenshots/mobile-dashboard.png" alt="Painel no celular" width="180">
  <img src="docs/screenshots/mobile-habits-dark.png" alt="Hábitos no celular, tema escuro" width="180">
</p>

## Visão Geral

O Habit Tracker permite que os usuários:

* Criem e gerenciem hábitos
* Criem e gerenciem rotinas
* Adicionem hábitos a rotinas
* Marquem hábitos e rotinas como concluídos
* Acompanhem o histórico de conclusões
* Acompanhem estatísticas e streaks
* Gerenciem perfis de usuário
* Se comuniquem através de chat em tempo real

O principal diferencial do projeto é o **sistema de Grupos**, que permite que a plataforma suporte tanto casos de uso sociais quanto empresariais.

## Grupos

Usuários podem criar ou participar de **grupos públicos ou privados**.

Ao criar um grupo, o tipo dele define como ele funciona.

### Grupos Sociais

Pensados para amigos, comunidades e atividades colaborativas.

Membros podem:

* Compartilhar hábitos e rotinas
* Participar de desafios
* Competir através de leaderboards
* Desbloquear conquistas
* Interagir através do chat do grupo

### Grupos Empresariais

Pensados para times e organizações.

Administradores podem:

* Gerenciar membros
* Definir hábitos obrigatórios
* Definir hábitos opcionais
* Criar rotinas compartilhadas
* Criar desafios
* Criar conquistas personalizadas
* Acompanhar a atividade do time através de dashboards
* Gerenciar cargos e permissões

Isso permite que a mesma plataforma seja usada tanto para:

> "Eu e meus amigos queremos criar um desafio."

quanto para:

> "Minha empresa quer gerenciar rotinas e objetivos de um time."

---

# Arquitetura

O projeto segue uma **arquitetura de microsserviços**, com cada serviço responsável por um domínio específico.

## Serviços Atuais

* API Gateway
* Auth Service
* User Service
* Habit Service
* Stats Service
* Social Service

O Routine Service eventualmente será separado do Habit Service conforme o projeto cresce.

## Serviços Planejados

* Group Service (com subgrupos)
* Challenge Service
* Achievement Service
* Notification Service
* Dashboard Service
* Workspace Service
* Feed Service
* File Service
* Routine Service

---

# Tecnologias

## Frontend

* Angular 21 (componentes standalone, signals, novo control flow)
* RxJS
* Vitest
* Prettier

## Backend

* Go
* Node.js
* gRPC
* Protocol Buffers
* PostgreSQL
* Redis

## Infraestrutura

* Docker
* Docker Compose
* Nginx

## Ferramentas de Desenvolvimento

* sqlc
* Goose
* protoc

---

# Responsabilidades dos Serviços

### Auth Service

Responsável pela autenticação e autorização.

### User Service

Responsável pelos dados e perfis dos usuários.

### Habit Service

Responsável por:

* Hábitos
* Rotinas
* Logs de hábitos
* Logs de rotinas
* Relacionamento entre hábitos e rotinas

### Stats Service

Responsável pelas estatísticas agregadas do usuário:

* Hábitos concluídos
* Rotinas concluídas
* Streak atual de hábitos
* Maior streak de hábitos
* Streak atual de rotinas
* Maior streak de rotinas

O Stats Service não é dono dos dados de hábitos ou rotinas. Esses dados pertencem ao Habit Service.

### Social Service

Responsável pela funcionalidade social e pelas interações entre usuários.

### API Gateway

Atua como ponto de entrada unificado para a plataforma.

O Gateway é responsável por:

* Expor endpoints HTTP/REST
* Encaminhar requisições para os serviços internos
* Comunicar-se com os serviços através de gRPC
* Gerenciar autenticação na entrada da API
* Padronizar as respostas da API
* Fornecer metadados das requisições e informações de tempo de execução

---

# Comunicação

Atualmente, os serviços se comunicam principalmente através de **gRPC**.

O API Gateway utiliza HTTP/REST como interface externa e gRPC para comunicação com os serviços internos.

Exemplo:

```text
Client
   |
   | HTTP/REST
   v
API Gateway
   |
   | gRPC
   v
User Service
```

---

# Respostas da API

O API Gateway utiliza uma estrutura padronizada para as respostas.

Exemplo:

```json
{
  "timestamp": "2026-09-23T02:55:07Z",
  "api_version": "v1",
  "duration_ms": 35,
  "message": "user found",
  "data": {
    "id": "9979b255-9042-45ad-b321-8f1875d8d562",
    "name": "Matheus",
    "email": "matheusteste4@gmail.com"
  },
  "status": "success",
  "http": {
    "method": "GET",
    "url": "/api/v1/user/GetUserByID/9979b255-9042-45ad-b321-8f1875d8d562"
  }
}
```

A estrutura fornece metadados consistentes entre os endpoints, incluindo versionamento da API, tempo de execução, informações HTTP, status da operação e dados retornados.

---

# Autenticação

Os endpoints protegidos da API utilizam **autenticação baseada em JWT**.

O cliente deve fornecer um JWT válido através do header `Authorization`:

```http
Authorization: Bearer <token>
```

O API Gateway valida as requisições autenticadas antes de encaminhá-las para o serviço interno apropriado.

---

# Frontend

O app web (**Habitflow**) é uma SPA em Angular 21 que conversa apenas com o API Gateway via `/api/v1`. Sem mocks: todas as telas usam endpoints reais.

## Funcionalidades

* **Hoje**: check-in de hábitos com um toque, anel de progresso, barras dos últimos 7 dias, card de sequência, métricas principais, heatmap de atividade de 26 semanas com insights dos últimos 30 dias, e rotinas que podem ser concluídas de uma vez
* **Hábitos e rotinas**: criar e editar hábitos em um diálogo, tira dos últimos 14 dias e sequência por hábito, rotinas com hábitos em chips removíveis, renomear, concluir e excluir com confirmação
* **Histórico**: totais, dias ativos, maior sequência, heatmap e linha do tempo dia a dia com filtro por hábitos ou rotinas
* **Comunidade**: busca enquanto digita, seguir e deixar de seguir, abas de seguindo/seguidores e perfis públicos com hábitos e rotinas compartilhados
* **Perfil**: editar nome e e-mail, conquistas vindas do Stats Service, seletor de tema claro/escuro e sair
* **PWA instalável**: instalação no computador e no Android (passo a passo de Adicionar à Tela de Início no iOS), abre offline pelo cache do service worker e avisa sobre novas versões com um botão *Atualizar*. Respostas da API nunca vão para o cache, então os check-ins sempre chegam ao servidor. O service worker só existe no build de produção (`npm run build`, Docker `prod`).
* Temas claro e escuro (segue o sistema na primeira visita), layout responsivo com barra de abas inferior no celular, toasts, carregamento com skeleton, e rótulos e foco acessíveis

## Design system

Os estilos globais ficam em `frontend/src/styles/`: `tokens.css` (cores, tipografia, espaçamento, raios e sombras dos dois temas), `base.css` (reset) e `components.css` (botões, cards, inputs, abas, chips, badges, estados vazios e de carregamento). Títulos usam *Fraunces*, o texto da interface usa *Plus Jakarta Sans* e os ícones são SVG inline.

## Estrutura

```text
frontend/src/
├── styles/                  # tokens de design, estilos base e de componentes
└── app/
    ├── core/
    │   ├── guards/          # proteção de rotas
    │   ├── interceptors/    # JWT e refresh
    │   ├── models/          # contratos TypeScript
    │   └── services/        # clientes da API, agregação de atividade, tema
    ├── layout/shell/        # sidebar, barra superior e barra de abas do celular
    ├── shared/
    │   ├── ui/              # ícone, diálogo, toast, avatar, heatmap, anel de progresso, logo
    │   └── utils/           # helpers de data e sequência
    └── features/            # páginas carregadas sob demanda
        ├── auth/
        ├── dashboard/
        ├── habits/
        ├── history/
        ├── profile/
        └── social/
```

## Comandos

```bash
cd frontend
npm ci
npm start                     # servidor de desenvolvimento com proxy da API
npm test -- --watch=false     # testes unitários (Vitest)
npx prettier --check .        # formatação, também verificada no CI
npm run build                 # build de produção
```

---

# Como Rodar

## Com Docker Compose

O Compose inicia o frontend, API Gateway, Auth, serviços Go, PostgreSQL, Redis e gera os certificados gRPC locais automaticamente. Não é necessário instalar Go ou Node.js na máquina.

Produção (frontend em [http://localhost:18080](http://localhost:18080); sem conflito de porta, use `http://localhost:8080`):

```bash
FRONTEND_PORT=18080 docker compose -f infra/compose/prod/docker-compose.yaml up --build
```

Desenvolvimento com recarga automática (frontend em [http://localhost:14200](http://localhost:14200); sem conflito de porta, use `http://localhost:4200`):

```bash
FRONTEND_DEV_PORT=14200 docker compose -f infra/compose/dev/docker-compose.yaml up --build
```

O gateway também fica disponível em `http://localhost:8084` e o Auth Service em `http://localhost:3000`. Para abrir um terminal dentro do frontend de desenvolvimento, use `docker compose -f infra/compose/dev/docker-compose.yaml exec frontend sh`. Os dados do PostgreSQL persistem no volume `postgres_data`. Para parar, use `Ctrl+C` ou `docker compose -f infra/compose/dev/docker-compose.yaml down` (ou troque pelo caminho de `prod`).

Os valores padrão de senha/JWT são apenas para testes locais. Antes de expor a stack, defina `POSTGRES_PASSWORD`, `JWT_SECRET` e `JWT_REFRESH_SECRET` no ambiente ou no arquivo `.env` da raiz.

## Rodando a partir do Código-Fonte

Clone o repositório:

```bash
git clone https://github.com/MatheusMendesL/Habit-tracker.git
cd Habit-tracker
```

Execute um serviço Go localmente:

```bash
cd services/habit-service
go run cmd/main.go
```

Repita o processo para `user-service`, `stats-service` e `social-service`.

Execute o Auth Service:

```bash
cd backend/auth-service-node
npm install
npm start
```

O API Gateway pode ser executado localmente a partir do diretório correspondente ao serviço.

### Variáveis de Ambiente

Cada serviço espera seu próprio arquivo `.env`.

Consulte o arquivo `.env.example` dentro de cada diretório de serviço para verificar as variáveis de ambiente necessárias, incluindo conexões com o banco de dados, portas gRPC e outras configurações específicas de cada serviço.

---

# Infraestrutura

O projeto foi desenvolvido para utilizar serviços containerizados através de Docker e Docker Compose.

A infraestrutura também utiliza:

* PostgreSQL
* Redis
* Nginx
* Oracle Cloud Infrastructure (OCI)

Atualmente, o Auth Service está hospedado no Oracle Cloud Infrastructure (OCI). O Compose local usa containers independentes para todos os serviços.

---

# Roadmap

As próximas etapas planejadas incluem:

* Hospedar todos os serviços no OCI
* Finalizar o API Gateway
* Implementar o Group Service
* Implementar o Challenge Service
* Implementar o Achievement Service
* Implementar o Notification Service
* Implementar o Dashboard Service
* Implementar o Workspace Service
* Implementar o Feed Service
* Implementar o File Service
* Separar o Routine Service do Habit Service conforme o domínio crescer

---

# Status do Projeto

O projeto está em desenvolvimento ativo.

Os microsserviços principais estão sendo desenvolvidos de forma independente, enquanto o API Gateway, o fluxo de autenticação, a comunicação entre serviços, a infraestrutura e os futuros serviços de domínio estão sendo progressivamente integrados à plataforma.
