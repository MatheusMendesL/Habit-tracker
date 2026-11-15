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

O frontend não possui mocks: login, hábitos, rotinas, histórico, estatísticas,
perfil e relacionamentos sociais usam somente endpoints existentes.

## GitHub Actions

O workflow `Validate project` roda em pull requests e pushes para `main`/`develop`:
lint de formatação, testes e build Angular, testes/build de todos os módulos Go,
testes do Auth Service, validação do Docker Compose e configuração Nginx.

Deploy não é executado automaticamente. Para habilitá-lo, deve ser criado um
workflow de ambiente protegido com `HOST`, `USERNAME` e `SSH_KEY` em GitHub
Secrets, além de uma aprovação obrigatória de environment. Nenhum segredo deve
ser colocado no repositório.
