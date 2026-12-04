# SISAF — Registro de Decisões Arquiteturais

Este diretório contém as decisões arquiteturais
do SISAF, documentadas no formato ADR
(Architecture Decision Record).

## Decisões registradas

### ADR-0001 — Identidade, autorização e licenciamento

[Consultar ADR-0001](ADR-0001-identidade-autorizacao-licenciamento.md)

Define a separação de responsabilidades entre:

- Supabase Auth Flaience.
- Autorização operacional de cada produto.
- Licenciamento comercial pelo Flaience Core.

Status: Aceita.

### ADR-0002 — Arquitetura Multi-Tenant

[Consultar ADR-0002](ADR-0002-arquitetura-multitenant.md)

Define o modelo de isolamento entre tenants,
identidades, memberships, permissões e escopos
de empresas e filiais.

Status: Aceita.

### ADR-0003 — Deploy com Docker Swarm e GHCR

[Consultar ADR-0003](ADR-0003-deploy-swarm-ghcr-rollback.md)

Define o processo de publicação de imagens,
atualização controlada, Healthcheck e rollback.

Status: Aceita.

## Regras para novas decisões

Cada nova ADR deve conter:

1. Identificador sequencial.
2. Título.
3. Data.
4. Estado da decisão.
5. Contexto e problema.
6. Decisão adotada.
7. Alternativas consideradas.
8. Consequências e riscos.
9. Referências relacionadas.

## Estados possíveis

- Proposta
- Aceita
- Substituída
- Revogada

Uma ADR aceita não deve ser apagada quando
uma decisão mudar.

Criar uma nova ADR e registrar qual decisão
anterior foi substituída.

## Continuidade

Antes de alterar decisões estruturais,
consultar os ADRs existentes e registrar
o motivo da mudança.
