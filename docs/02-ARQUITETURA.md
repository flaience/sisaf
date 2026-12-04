# SISAF — Arquitetura Técnica

Atualizado em: 2026-12-03

## 1. Ecossistema Flaience

A Flaience é o núcleo empresarial e tecnológico
responsável pelo desenvolvimento de plataformas
operacionais integradas.

Componentes principais:

### Flaience Core

Responsável pela camada comercial do ecossistema:

- Clientes e organizações contratantes.
- Contratos comerciais.
- Produtos contratados.
- Situação dos contratos.
- Verificação de entitlement dos produtos.

O Flaience Core não substitui as regras internas
de autorização de cada produto.

### SISAF

Sistema Administrativo Financeiro.

Responsabilidades planejadas:

- Cadastro unificado de pessoas.
- Empresas e filiais.
- Usuários e permissões.
- Produtos e serviços.
- Estoque.
- Operações administrativas e financeiras.
- Integrações e automações futuras.

A API utiliza NestJS com Fastify, Node.js 24,
PostgreSQL e Drizzle ORM.

### SISAG

Sistema de agendamento e atendimento.

É um produto independente do SISAF.

Sua autenticação operacional atual permanece
inalterada. A migração para a autenticação
centralizada deverá ocorrer posteriormente,
mediante planejamento e testes específicos.

## 2. Autenticação centralizada

O Supabase Auth da Flaience é a autoridade
de identidade planejada para os produtos.

Projeto Supabase Flaience:
xvghbsktiwsewupsnwap

Issuer:
https://xvghbsktiwsewupsnwap.supabase.co/auth/v1

Audience:
authenticated

Algoritmo aceito pelo SISAF:
ES256

As assinaturas são validadas utilizando JWKS
remoto por HTTPS.

A identidade autenticada é determinada
pelos claims issuer e subject do JWT.

## 3. Autorização por produto

Autenticação não significa autorização.

O SISAF realiza verificações independentes de:

1. Assinatura e validade do JWT.
2. Identidade correspondente.
3. Membership no tenant solicitado.
4. Situação da identidade e do membership.
5. Escopo de empresas e filiais.
6. Permissões disponíveis.
7. Direito comercial de utilização do SISAF.

A verificação é realizada pelos componentes
TokenVerifierService,
SecurityContextResolverService,
AuthorizationService,
SecurityGuard e
ProductEntitlementService.

## 4. Isolamento entre tenants

O SISAF utiliza arquitetura multi-tenant.

Os dados e permissões devem respeitar
a identidade do tenant.

O cabeçalho X-Tenant-Id identifica o tenant
solicitado nas requisições protegidas.

O valor informado pelo cliente não concede
acesso por si só.

A associação da identidade ao tenant deve
ser validada pelo servidor.

## 5. Integração comercial

O SISAF consulta o Flaience Core por meio
de comunicação interna entre serviços.

O Flaience Core determina se o produto
SISAF está comercialmente habilitado
para o tenant solicitado.

A comunicação utiliza autenticação interna
por token de serviço.

Em caso de falha ou negativa na consulta
de entitlement, o acesso deve ser negado.

## 6. Banco de dados

O banco operacional do SISAF utiliza
PostgreSQL no Neon.

O schema sisaf_core contém as estruturas
de identidade, tenant e autorização.

As migrações são versionadas com o código.

As operações de migração devem utilizar
procedimentos controlados e backups.

## 7. Infraestrutura

A API é executada em Docker Swarm,
na VPS Contabo.

As imagens são publicadas no GHCR
por meio do pipeline GitHub Actions.

O serviço operacional é sisaf_api.

As configurações sensíveis são fornecidas
por Docker Secrets.

O Healthcheck utiliza /health/ready.

## 8. Princípios arquiteturais

- Segurança por padrão.
- Isolamento entre tenants.
- Autenticação centralizada.
- Autorização independente por produto.
- Licenciamento controlado pelo Flaience Core.
- Falha segura (fail-closed).
- Implantação com rollback.
- Migrações controladas.
- Documentação versionada.
- Baixo custo inicial e escalabilidade planejada.

## 9. Estado de implementação

Implementado e validado:

- JWT ES256 e JWKS HTTPS.
- Resolução de identidade e autorização.
- SecurityGuard.
- Integração de entitlement.
- Healthcheck.
- Testes de segurança e isolamento.

Em desenvolvimento:

- Endpoint GET /auth/context.
- Interfaces administrativas e financeiras.
- Ampliação das funcionalidades operacionais.
- Integração completa com o frontend.

Este documento descreve a arquitetura conhecida
nesta data. Toda mudança deve ser acompanhada
de revisão documental.
