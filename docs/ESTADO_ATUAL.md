# SISAF — Estado Atual

Atualizado em: 2026-12-03

## Repositório

- GitHub: flaience/sisaf
- Branch de desenvolvimento: develop/setup-inicial
- Último commit publicado confirmado: 025c845
- Conferir o HEAD antes de retomar os trabalhos.

## Arquitetura

- API: NestJS com Fastify.
- Runtime: Node.js 24.
- Banco operacional: Neon PostgreSQL.
- Infraestrutura: Docker Swarm na VPS Contabo.
- Imagens: GitHub Container Registry (GHCR).
- Autenticação central: Supabase Auth Flaience.
- Autorização: identidades, memberships, permissões e tenants.
- Licenciamento: Flaience Core.

## Segurança

- JWT ES256.
- JWKS remoto HTTPS.
- Issuer e audience validados com token real.
- SecurityGuard implementado.
- Verificação de entitlement pelo Flaience Core.
- Healthcheck em /health/ready.

## Estado do desenvolvimento

- API implantada com suporte a ES256.
- Configuração OIDC aplicada ao serviço sisaf_api.
- Healthcheck operacional validado.
- Testes criptográficos e de autorização aprovados.
- Endpoint GET /auth/context criado localmente.
- Controller registrado no SecurityModule.
- Teste auth-context-http.test.cjs criado e aprovado.
- Endpoint /auth/context ainda não publicado no GitHub
  nem implantado no serviço operacional.

## Contrato comercial de homologação

- Produto: SISAF.
- Situação conhecida: inativo.
- Provisionamento conhecido: pendente.
- Não ativar sem procedimento de homologação definido.

## Próximos passos

1. Integrar auth-context-http.test.cjs à suíte test:security.
2. Executar a suíte completa.
3. Revisar alterações locais e arquivos não rastreados.
4. Documentar arquitetura, infraestrutura e banco.
5. Criar commit controlado.
6. Validar CI e planejar implantação.
7. Testar autorização operacional sem liberar contratos indevidamente.

## Procedimento de retomada

1. Ler este arquivo e docs/README.md.
2. Verificar git status, branch e último commit.
3. Inspecionar o estado do serviço sisaf_api.
4. Confirmar a configuração de Healthcheck e OIDC.
5. Verificar o resultado dos testes e do CI.
6. Não executar migrações ou deploy sem avaliar o estado atual.

## Segurança operacional

Nunca publicar:
- DATABASE_URL completo com credenciais.
- JWTs, refresh tokens ou senhas.
- Tokens internos do Flaience Core.
- Conteúdo dos Docker Secrets.

## Marco de retomada — 03/12/2026

O desenvolvimento funcional foi pausado para
documentação e manualização do projeto.

Última funcionalidade trabalhada:
GET /auth/context

Situação confirmada:
- Controller criado.
- Controller registrado no SecurityModule.
- Compilação TypeScript aprovada.
- Testes HTTP do contexto autenticado aprovados.

Marco pendente de confirmação:
AUTH_CONTEXT_INTEGRADO_A_SUITE

Ao concluir a documentação:

1. Verificar se auth-context-http.test.cjs está
   integrado ao script test:security do package.json.
2. Se não estiver, realizar essa integração.
3. Executar a suíte completa de segurança.
4. Revisar as alterações no Git.
5. Criar commit e validar o GitHub Actions.
6. Planejar a implantação controlada.

Não implantar o endpoint antes da conclusão
dos testes e da revisão de segurança.

Prioridade atual:
Concluir a documentação técnica e operacional
do SISAF antes de retomar o desenvolvimento.


## Atualização — 04/12/2026

### Endpoint de contexto autenticado

Commit local: 39762e3

Mensagem:
feat(auth): add protected authentication context endpoint

Implementado:
- GET /auth/context.
- AuthContextController.
- Registro no SecurityModule.
- Proteção pelo SecurityGuard.
- Teste HTTP integrado à suíte test:security.

Validações:
- Compilação TypeScript aprovada.
- Suíte completa de segurança aprovada.
- Ausência de token bloqueada.
- Token inválido bloqueado.
- Acesso entre tenants bloqueado.
- Contrato comercial inativo bloqueado.
- Flaience Core indisponível bloqueado.
- Contexto autorizado retornado corretamente.

Situação:
- Commit criado localmente.
- Publicação no GitHub pendente.
- CI do novo commit pendente.
- Deploy operacional não realizado.

Próximos passos:
1. Publicar o commit 39762e3.
2. Confirmar aprovação do GitHub Actions.
3. Verificar a imagem publicada no GHCR.
4. Planejar implantação controlada.
5. Validar Healthcheck após o deploy.
6. Homologar autorização com JWT real,
   preservando o contrato comercial inativo.

A aprovação dos testes simulados não
substitui a homologação operacional.

## Homologação OIDC operacional — 04/12/2026

O endpoint GET /auth/context foi implantado
e validado no serviço sisaf_api.

Verificações aprovadas:

- /health: HTTP 200.
- /health/ready: HTTP 200.
- /auth/context sem token: HTTP 401.
- Supabase Auth com usuário real de teste: HTTP 200.
- /auth/context com JWT válido e sem membership:
  HTTP 403.

Marco:
SISAF_ACESSO_SEM_MEMBERSHIP_NEGADO_OK

Conclusão:
A autenticação centralizada está operacional
e o acesso sem membership foi negado.

Pendente:
Homologar o fluxo positivo com membership,
permissões e contrato comercial válido.

O contrato comercial de homologação
permanece inativo e com provisionamento pendente.

## Suite consolidada de seguranca — 04/12/2026

O script npm run test:security inclui agora
os testes de autenticacao, autorizacao multitenant
e licenciamento comercial do Flaience Core.

Foram adicionados cinco arquivos de testes comerciais
ao script existente, sem remover testes anteriores.

Validacao local:
EXIT_CODE=0

Marco:
LICENCIAMENTO_COMERCIAL_TESTES_OK

Os cenarios de bloqueio comercial, timeout,
respostas invalidas e fail closed foram aprovados.

A alteracao ainda precisa ser versionada
e publicada no GitHub.

Pendente:
Homologacao operacional com membership valido
e verificacao comercial real.

Contrato SISAF de homologacao permanece inativo
e com provisionamento pendente.

## Homologacao E2E de licenciamento — 04/12/2026

O teste security-e2e.integration.cjs foi ampliado
para verificar o bloqueio comercial apos
autenticacao e autorizacao validas.

Marco aprovado:
E2E_INACTIVE_CONTRACT_DENIED_OK

Cenario:
JWT ES256 valido + membership ativo
+ licenciamento simulado como inativo
= HTTP 403.

Ambiente:
PostgreSQL isolado sisaf_v5_validation.

Limpeza confirmada:
IDENTITIES=0
MEMBERSHIPS=0
PERMISSIONS=0
UNITS=0
TENANTS=0

Pendente:
Publicar o teste e confirmar sua execucao no CI.

A homologacao com o Flaience Core operacional
ainda nao foi realizada para esse cenario.

Neon operacional e contratos comerciais
permanecem inalterados.

## CI integrado com banco descartavel — 04/12/2026

Marco concluido:
CI_INTEGRATION_VALIDADO

Commit:
5cdb92b

O GitHub Actions executa testes de seguranca,
migracoes Drizzle e testes integrados E2E
antes de publicar imagens no GHCR.

PostgreSQL temporario:
sisaf_v5_validation

Validacao local:
TABELAS_SISAF=10
MIGRACOES_DRIZZLE=3
SISAF_INTEGRATION_FRESH_DATABASE_OK
EXIT_CODE=0

GitHub Actions aprovado para o commit 5cdb92b.

A homologacao comercial com o Flaience Core
operacional permanece pendente.

Nao houve novo deploy na Contabo nesta etapa.

SISAG e Neon operacional preservados.
Contrato comercial de homologacao permanece
inativo e com provisionamento pendente.
