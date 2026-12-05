# SISAF — Diário de Desenvolvimento

Atualizado em: 2026-12-03

## Finalidade

Registrar a evolução técnica do SISAF,
incluindo decisões, implementações,
testes, incidentes e próximos passos.

Este documento complementa ESTADO_ATUAL.md.

O diário contém um histórico reconstruído
a partir dos trabalhos realizados.

Datas exatas não confirmadas não devem
ser consideradas datas oficiais de execução.

---

## Fase 1 — Concepção do SISAF

Foi definida a criação do SISAF como
Sistema Administrativo Financeiro da Flaience.

Objetivos principais:

- Administração e controle financeiro.
- Cadastro unificado de pessoas.
- Cadastro de produtos e serviços.
- Gestão de empresas e filiais.
- Controle de acesso.
- Integração com automações e IA.
- Baixo custo inicial.
- Segurança e escalabilidade.

Foi estabelecida a separação entre
os produtos SISAF e SISAG.

---

## Fase 2 — Repositório e ambiente

Repositório criado:

github.com/flaience/sisaf

Branch de desenvolvimento:

develop/setup-inicial

Infraestrutura:

- VPS Contabo.
- Docker Swarm.
- GitHub Actions.
- GitHub Container Registry.
- Node.js 24.
- NestJS.
- Fastify.

Foi criada a API inicial e estabelecido
o processo de compilação e publicação.

---

## Fase 3 — Flaience Core

Foi estabelecida uma camada comercial
independente dos produtos operacionais.

O Flaience Core é responsável pelos
contratos comerciais e entitlements.

O SISAF consulta o Core para verificar
o direito de utilização do produto.

A comunicação interna utiliza autenticação
por token de serviço.

Foi adotada a política fail-closed.

---

## Fase 4 — Banco de dados

O SISAF utiliza PostgreSQL no Neon.

Foi estabelecida a separação entre:

- Schema legado public.
- Schema sisaf_core.

Três migrações iniciais foram aplicadas
ao schema sisaf_core.

O histórico anterior de migrações
foi preservado.

Antes das migrações, foi criada
uma branch de backup no Neon:

backup-antes-migracoes-sisaf

Também foi criado um tenant SISAF
exclusivo para homologação.

---

## Fase 5 — Autenticação centralizada

Foi escolhida a utilização de
Supabase Auth Flaience como autoridade
central de identidade.

O projeto utiliza JWT ES256.

Foram validados:

- Issuer.
- Audience authenticated.
- JWKS HTTPS.
- Assinatura criptográfica ES256.
- Identificador kid.

Foi criado um usuário de homologação
no Supabase Auth da Flaience.

Um JWT real foi autenticado e validado
criptograficamente.

---

## Fase 6 — Segurança e autorização

Foram implementados ou validados:

- TokenVerifierService.
- SecurityContextResolverService.
- AuthorizationService.
- SecurityGuard.
- ProductEntitlementService.
- Isolamento entre tenants.
- Memberships e permissões.
- Verificação comercial de entitlement.

Foi adotada a rejeição de tokens RS256
pelo validador configurado para ES256.

---

## Fase 7 — Testes ES256

Foi preparado um PostgreSQL temporário
para testes integrados.

Contêiner utilizado:

sisaf-pg-es256-test

Banco:

sisaf_v5_validation

As migrações necessárias foram aplicadas
ao ambiente descartável.

Foram aprovados os testes:

- JWT criptográfico.
- JWKS.
- HTTPS JWKS.
- Segurança E2E.
- Autorização.
- Isolamento entre tenants.
- Segurança HTTP.

Os bancos operacionais não foram utilizados
nos testes integrados de escrita.

---

## Fase 8 — Publicação ES256

Commit:

025c845

Mensagem:

fix(auth): validate ES256 JWTs and
update security tests

O commit foi enviado à branch
develop/setup-inicial.

O GitHub Actions foi aprovado.

A imagem correspondente foi
publicada no GHCR.

---

## Fase 9 — Healthcheck e implantação

Foi configurado Healthcheck utilizando:

GET /health/ready

A rota verifica a disponibilidade da API
e a conexão com PostgreSQL.

O Docker Swarm utiliza:

- start-first.
- rollback automático.
- monitoramento de 60 segundos.

Durante a primeira tentativa de deploy,
foi utilizada uma tag abreviada de commit.

O Swarm rejeitou a nova tarefa:

No such image

O rollback preservou a versão anterior.

O procedimento foi corrigido utilizando
o SHA completo do commit.

A nova implantação foi concluída.

A API respondeu HTTP 200 em:

- /health
- /health/ready

---

## Fase 10 — Configuração OIDC

Foram configuradas no serviço sisaf_api:

- OIDC_ISSUER.
- OIDC_AUDIENCE.
- OIDC_JWKS_URI.

A atualização do Docker Swarm convergiu.

O contêiner foi confirmado healthy.

A homologação completa de autorização
operacional ainda é uma pendência.

---

## Fase 11 — Endpoint autenticado

Foi iniciado o desenvolvimento de:

GET /auth/context

Arquivos envolvidos:

apps/api/src/security/auth-context.controller.ts

apps/api/src/security/security.module.ts

apps/api/tests/auth-context-http.test.cjs

O controller utiliza SecurityGuard.

A compilação TypeScript foi aprovada.

Os testes HTTP simulados foram aprovados,
incluindo bloqueio por contrato inativo
e isolamento entre tenants.

A funcionalidade ainda não foi
implantada operacionalmente.

---

## Fase 12 — Pausa para documentação

Em 03/12/2026, foi decidido priorizar
a documentação técnica e operacional
antes de continuar novas funcionalidades.

Foi criada a pasta docs/ para preservar:

- Arquitetura.
- Infraestrutura.
- Banco de dados.
- Segurança.
- Integração comercial.
- Testes.
- Estado atual.
- Histórico de desenvolvimento.
- Decisões arquiteturais.

---

## Ponto de retomada

Marco:

AUTH_CONTEXT_INTEGRADO_A_SUITE

Esse marco representa a integração do
teste auth-context-http.test.cjs ao
script test:security do package.json.

A execução desse marco ainda deve
ser confirmada no repositório.

Ao concluir a documentação:

1. Inspecionar apps/api/package.json.
2. Confirmar a integração do teste.
3. Integrar o teste se necessário.
4. Executar a suíte de segurança.
5. Revisar alterações locais.
6. Criar commit controlado.
7. Validar o GitHub Actions.
8. Planejar implantação com rollback.

Não ativar contratos comerciais
nem conceder permissões indevidas.

---

## Regras para novos registros

Cada entrada futura deve informar:

- Data.
- Objetivo.
- Alterações realizadas.
- Arquivos ou serviços afetados.
- Testes executados.
- Resultado.
- Commit, quando aplicável.
- Pendências e riscos.

Nunca registrar credenciais ou secrets.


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

---

## Homologação operacional OIDC — 04/12/2026

### Objetivo

Validar a integração real entre Supabase Auth
Flaience e o endpoint protegido do SISAF.

### Ambiente

- SISAF operacional no Docker Swarm.
- Endpoint GET /auth/context.
- Supabase Auth central da Flaience.
- Banco operacional Neon.
- Tenant exclusivo de homologação.

### Verificações realizadas

O tenant de homologação foi consultado
diretamente no Neon.

Resultado:
MEMBERSHIPS_TENANT_HOMOLOGACAO=0

Foi realizada autenticação real do usuário
de homologação no Supabase Flaience.

Resultado:
SUPABASE_AUTH_HTTP=200

O JWT obtido foi enviado ao SISAF,
informando o tenant de homologação.

Resultado:
SISAF_CONTEXT_HTTP=403
SISAF_ACESSO_SEM_MEMBERSHIP_NEGADO_OK

### Conclusão

O SISAF negou acesso a um usuário
autenticado sem membership no tenant.

Nenhum membership foi criado.
Nenhuma permissão foi concedida.
Nenhum contrato comercial foi ativado.

### Pendências

- Homologar identidade com membership válido.
- Homologar permissões e escopos reais.
- Homologar contrato comercial ativo.
- Validar revogação e suspensão de acesso.
- Ampliar os testes de integração operacional.

Não ativar contratos sem um procedimento
específico de homologação.

---

## Consolidacao dos testes de seguranca e licenciamento — 04/12/2026

### Objetivo

Integrar os testes comerciais do Flaience Core
a suite oficial de seguranca do SISAF.

### Alteracao

O script test:security em apps/api/package.json
passou a executar tambem:

- product-entitlement.test.cjs
- product-entitlement-service.test.cjs
- flaience-entitlement.repository.test.cjs
- flaience-entitlement-timeout.test.cjs
- flaience-entitlement-nestjs.test.cjs

### Validacao

Execucao em container Node.js 24,
sem acesso a rede externa.

Resultado:
EXIT_CODE=0

Marco:
LICENCIAMENTO_COMERCIAL_TESTES_OK

Foram aprovados os cenarios de:

- Contrato ativo e valido.
- Contrato inativo ou com provisionamento pendente.
- Contrato de outro tenant.
- Contrato expirado ou com datas invalidas.
- Contratacao ausente ou duplicada.
- Falhas HTTP, respostas invalidas e timeout.
- Integracao NestJS e comportamento fail closed.

### Limites da validacao

Os testes comerciais utilizaram cenarios controlados
e nao homologam integralmente uma contratacao real
contra o Flaience Core operacional.

### Pendencias

- Homologar membership valido com contrato inativo.
- Homologar permissões e escopos operacionais.
- Homologar fluxo positivo com contrato ativo
  em ambiente controlado.

Nenhum contrato foi ativado e nenhum membership
operacional foi criado nesta etapa.

---

## Homologacao E2E de bloqueio comercial — 04/12/2026

### Objetivo

Validar o bloqueio de acesso quando uma identidade
possui JWT valido e membership ativo, mas o
licenciamento comercial e negado.

### Ambiente

- Node.js 24 em container Docker.
- PostgreSQL isolado: sisaf_v5_validation.
- JWT ES256 gerado para teste.
- JWKS HTTPS com certificados de homologacao.
- AuthorizationService e SecurityGuard reais.
- ProductEntitlementService simulado no teste.

### Alteracao

O arquivo security-e2e.integration.cjs passou
a incluir uma negativa comercial simulada
apos a validacao do acesso autorizado.

### Resultados

E2E_MISSING_TOKEN_OK
E2E_JWT_JWKS_POSTGRES_OK
E2E_INACTIVE_CONTRACT_DENIED_OK
E2E_CROSS_TENANT_DENIED_OK
E2E_INVALID_TOKEN_DENIED_OK
SECURITY_E2E_INTEGRATION_OK
SECURITY_E2E_INACTIVE_CONTRACT_VALIDATED

### Limites da validacao

O teste utiliza PostgreSQL real de homologacao,
mas simula a resposta de negativa comercial.

Nao representa uma consulta operacional real
ao Flaience Core.

### Limpeza

Apos a execucao, foram confirmados:

IDENTITIES=0
MEMBERSHIPS=0
PERMISSIONS=0
UNITS=0
TENANTS=0

### Pendencias

- Publicar a nova cobertura de testes no GitHub.
- Confirmar a execucao da suite integrada no CI.
- Planejar homologacao comercial real controlada.

Nenhum registro do Neon operacional foi alterado.
Nenhum contrato comercial foi ativado.

---

## CI com PostgreSQL e testes integrados — 04/12/2026

### Objetivo

Ampliar o GitHub Actions do SISAF para executar
migracoes e testes integrados antes da publicacao
de novas imagens no GHCR.

### Implementacao

Commit: 5cdb92b

Arquivos:
- .github/workflows/api-ci.yml
- apps/api/tests/migrate-test-db.cjs

O pipeline passou a utilizar PostgreSQL 17
descartavel com o banco sisaf_v5_validation.

O executor de testes aplica as tres migracoes
oficiais do diretorio drizzle-core.

O CI tambem gera certificados HTTPS temporarios
para os testes JWT ES256 e JWKS.

### Sequencia de validacao

1. Instalacao das dependencias.
2. Validacao TypeScript.
3. Build NestJS.
4. Testes de seguranca e licenciamento.
5. Preparacao do PostgreSQL temporario.
6. Aplicacao das migracoes Drizzle.
7. Geracao dos certificados JWKS.
8. Execucao dos testes integrados.
9. Publicacao da imagem no GHCR.

A publicacao ocorre somente apos a aprovacao
das verificacoes anteriores.

### Evidencias

Migracoes aplicadas em banco inicialmente vazio:
- TABELAS_SISAF=10
- MIGRACOES_DRIZZLE=3

Suite integrada local:
SISAF_INTEGRATION_FRESH_DATABASE_OK
EXIT_CODE=0

GitHub Actions:
Commit 5cdb92b aprovado.

### Protecoes

- Nenhuma credencial operacional do Neon utilizada.
- Executor de migracoes operacionais preservado.
- Nenhum contrato comercial ativado.
- Nenhum membership operacional criado.
- Nenhuma alteracao realizada no SISAG.

### Pendencias

- Homologar a consulta comercial real ao Flaience Core.
- Planejar o fluxo positivo de autorizacao comercial.
- Continuar o desenvolvimento dos modulos do SISAF.
