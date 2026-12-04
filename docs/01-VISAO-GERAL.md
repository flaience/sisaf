# SISAF — Visão Geral do Projeto

Atualizado em: 2026-12-03

## 1. Identificação

Nome: SISAF
Descrição: Sistema Administrativo Financeiro

Organização responsável: Flaience

Repositório:
https://github.com/flaience/sisaf

## 2. Missão

Desenvolver uma plataforma administrativa
e financeira segura, confiável, ágil,
escalável e economicamente acessível.

O SISAF deverá apoiar a gestão operacional
das organizações por meio de processos
integrados, automação e inteligência artificial.

## 3. Problema que buscamos resolver

Sistemas tradicionais de ERP e CRM podem
apresentar custos elevados, processos
complexos e dificuldades de integração.

O SISAF pretende oferecer uma alternativa
modular, integrada e preparada para
automação contextual.

## 4. Princípios do produto

- Segurança desde a concepção.
- Integridade das informações.
- Isolamento entre organizações.
- Simplicidade operacional.
- Escalabilidade progressiva.
- Baixo custo inicial.
- Automação responsável.
- Rastreabilidade e auditoria.
- Integração entre plataformas.
- Documentação contínua.

## 5. Ecossistema Flaience

O ecossistema possui componentes com
responsabilidades independentes.

### Flaience Core

Camada comercial responsável por
clientes, contratos, produtos contratados,
provisionamento e entitlements.

### SISAF

Plataforma administrativa e financeira.

### SISAG

Plataforma de agendamento e atendimento.

O SISAG é independente do SISAF.
Alterações em uma plataforma não devem
modificar automaticamente a outra.

## 6. Domínios funcionais planejados

### Pessoas

Cadastro unificado para representar,
conforme o modelo de domínio:

- Pessoas físicas.
- Pessoas jurídicas.
- Clientes.
- Fornecedores.
- Usuários.
- Empresas e filiais.

A modelagem deverá evitar duplicidade
desnecessária de cadastros.

### Produtos e serviços

- Cadastro de produtos.
- Cadastro de serviços.
- Grupos de produtos.
- Controle de estoque.
- Classificação e tributação.

### Gestão administrativa

- Estrutura organizacional.
- Empresas e filiais.
- Usuários e permissões.
- Processos administrativos.
- Auditoria de operações.

### Gestão financeira

- Contas a pagar.
- Contas a receber.
- Movimentações financeiras.
- Controles e relatórios gerenciais.
- Integração com processos comerciais.

Essas capacidades descrevem a visão
do produto e não significam que todos
os módulos já estejam implementados.

## 7. Inteligência artificial e automação

O SISAF deverá evoluir para oferecer
automações e assistência contextual.

Possibilidades planejadas:

- Apoio ao cadastro de informações.
- Validação e higienização de dados.
- Auxílio à conformidade.
- Análise de informações administrativas.
- Automação de processos repetitivos.
- Integração com outras plataformas.

As operações sensíveis deverão respeitar
permissões, políticas e mecanismos
de auditoria.

## 8. Arquitetura tecnológica

Tecnologias atualmente adotadas:

- Node.js 24.
- NestJS.
- Fastify.
- TypeScript.
- PostgreSQL.
- Neon.
- Drizzle ORM.
- Docker Swarm.
- GitHub Actions.
- GHCR.
- Supabase Auth Flaience.

O Flaience Core controla os direitos
comerciais de acesso ao SISAF.

## 9. Modelo de segurança

A segurança considera três dimensões:

Autenticação:
identificar o usuário.

Autorização:
determinar o que ele pode fazer
no tenant correspondente.

Licenciamento:
verificar se o tenant possui
contratação comercial válida.

Essas dimensões são independentes
e devem ser verificadas no servidor.

## 10. Estado atual

Componentes implementados ou validados:

- Estrutura inicial da API.
- Banco PostgreSQL.
- Schema sisaf_core.
- Migrações iniciais.
- JWT ES256.
- JWKS HTTPS.
- Integração OIDC.
- Identidades e memberships.
- Mecanismos de autorização.
- Consulta comercial de entitlement.
- Healthcheck operacional.
- Testes automatizados de segurança.

Em desenvolvimento:

- Endpoint GET /auth/context.
- Expansão dos módulos operacionais.
- Frontend e fluxos administrativos.
- Homologação completa de acesso.

Consultar docs/ESTADO_ATUAL.md para
o estado detalhado e atualizado.

## 11. Estratégia de evolução

Prioridades gerais:

1. Consolidar arquitetura e documentação.
2. Concluir autenticação e autorização.
3. Homologar os fluxos operacionais.
4. Evoluir o cadastro unificado de pessoas.
5. Implementar os módulos de produtos.
6. Expandir funcionalidades administrativas.
7. Desenvolver os módulos financeiros.
8. Incorporar automações e integrações.
9. Ampliar monitoramento e auditoria.
10. Evoluir a escalabilidade do ambiente.

A ordem poderá mudar conforme
decisões técnicas e necessidades do negócio.

## 12. Continuidade do desenvolvimento

A documentação oficial encontra-se
no diretório docs/.

Antes de continuar o projeto, consultar:

- docs/README.md
- docs/ESTADO_ATUAL.md
- docs/DIARIO.md
- docs/02-ARQUITETURA.md

O estado atual deve prevalecer sobre
planos antigos ou hipóteses anteriores.

Nenhum procedimento operacional deve
ser executado sem verificar o ambiente.

## 13. Regras de documentação

Toda alteração relevante deverá registrar:

- Motivação.
- Componentes afetados.
- Decisão tomada.
- Testes realizados.
- Resultado.
- Commit relacionado.
- Pendências e riscos.

Nunca incluir credenciais ou secrets
nos documentos versionados.
