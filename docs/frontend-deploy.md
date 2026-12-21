# Frontend e CI/CD

O frontend Angular usa o API Gateway através de `/api/v1`. Em desenvolvimento, o
Nginx da stack existente encaminha `/api/v1/auth/*` para o Auth Service e os
demais domínios para o Gateway.

## Execução local

```bash
cd frontend
npm ci
npm start
```

Com o `npm start`, o proxy de desenvolvimento encaminha `/api/*` para o
Nginx do backend em `http://localhost:80`.

O frontend não possui mocks: login, hábitos, rotinas, histórico, estatísticas,
perfil e relacionamentos sociais usam somente endpoints existentes.

## Estrutura do frontend

```text
frontend/src/
├── styles/                  # tokens de design (tema claro/escuro), base e componentes
└── app/
    ├── core/
    │   ├── guards/          # proteção de rotas
    │   ├── interceptors/    # autenticação JWT e refresh
    │   ├── models/          # contratos TypeScript
    │   └── services/        # API base, serviços por domínio, atividade e tema
    ├── layout/shell/        # sidebar, barra superior e barra de abas do celular
    ├── shared/
    │   ├── ui/              # componentes visuais reutilizáveis
    │   └── utils/           # helpers de data e sequência
    └── features/            # telas roteadas (lazy loading)
        ├── auth/
        ├── dashboard/
        ├── habits/
        ├── history/
        ├── profile/
        └── social/
```

## Testes e build

```bash
cd frontend
npm ci
npx prettier --check .
npm test -- --watch=false
npm run build -- --configuration production
```

Para validar a imagem Docker localmente:

```bash
docker build -t habit-tracker-frontend:local frontend
docker run --rm -p 8088:80 habit-tracker-frontend:local
```

Depois, abra `http://localhost:8088`. A API continua sendo acessada pelo
prefixo `/api/v1` e precisa estar disponível através do Nginx da stack.

## GitHub Actions

O workflow `Validate project` roda em pull requests e pushes para `main`/`develop`:
lint de formatação, testes e build Angular, testes/build de todos os módulos Go,
testes do Auth Service, validação do Docker Compose e configuração Nginx.

Deploy não é executado automaticamente. Para habilitá-lo, deve ser criado um
workflow de ambiente protegido com `HOST`, `USERNAME` e `SSH_KEY` em GitHub
Secrets, além de uma aprovação obrigatória de environment. Nenhum segredo deve
ser colocado no repositório.
