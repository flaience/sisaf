# SISAF — Integração com Flaience Core

Atualizado em: 2026-12-03

## 1. Objetivo

O Flaience Core é responsável pela camada
comercial do ecossistema Flaience.

O SISAF é responsável pelas operações
administrativas e financeiras do produto.

A contratação comercial e a autorização
interna são responsabilidades distintas.

## 2. Responsabilidades do Flaience Core

- Cadastro comercial de clientes.
- Gestão de contratos.
- Produtos contratados.
- Situação comercial dos contratos.
- Controle de provisionamento.
- Verificação de entitlement por produto.

O Flaience Core não substitui os
controles internos de permissões do SISAF.

## 3. Responsabilidades do SISAF

- Identidades vinculadas ao produto.
- Tenants operacionais.
- Memberships.
- Permissões.
- Escopo de empresas e filiais.
- Controle de acesso aos recursos internos.

## 4. Fluxo de autorização

Uma requisição protegida no SISAF segue:

1. Receber JWT e X-Tenant-Id.
2. Validar JWT via Supabase Flaience.
3. Identificar o usuário.
4. Verificar membership no tenant.
5. Resolver permissões e escopo.
6. Consultar entitlement no Flaience Core.
7. Permitir ou negar a requisição.

Um contrato ativo não dispensa
a existência de permissões internas.

Um usuário autorizado internamente não
dispensa a contratação comercial ativa.

## 5. Comunicação interna

O SISAF utiliza o serviço:

flaience-core_api

A comunicação conhecida utiliza
a rede interna do Docker Swarm.

O acesso interno é autenticado por
um token de serviço fornecido via
Docker Secret.

Secret:

flaience_core_service_token_v1

Nunca documentar o conteúdo do token.

## 6. Consulta de entitlement

Endpoint interno conhecido:

GET /internal/entitlements/sisaf

Parâmetro de consulta:

tenant_id

O endpoint verifica o direito comercial
de utilização do SISAF pelo tenant.

O resultado deve ser interpretado pelo
ProductEntitlementService.

A implementação exata dos códigos HTTP
e campos de resposta deve ser conferida
no código do Flaience Core.

## 7. Comportamento de segurança

Contrato comercial inativo:
acesso negado.

Tenant sem contratação válida:
acesso negado.

Flaience Core indisponível:
acesso negado.

A comunicação não deve utilizar
permissão implícita em caso de erro.

Princípio adotado:
fail-closed.

## 8. Cliente comercial de homologação

Cliente de teste conhecido:

Imobiliária Horizonte - Teste

Identificador comercial conhecido:

94a8cbd5-e96e-4c54-bc0f-95d4037f7a09

Tenant SISAF:

49c486e5-ecdb-4310-8b92-c4b5bdea9e34

Contrato SISAF:

45d66f67-6cb4-4ca6-9749-493a635b3748

Estado comercial conhecido:

situacao: inativo
provisionamento_status: pendente

Esses estados devem ser novamente
consultados antes de qualquer ativação.

## 9. Separação entre produtos

O cliente comercial pode possuir
contratações de múltiplos produtos.

Cada produto mantém suas próprias
regras de autorização operacional.

A existência de um contrato de outro
produto não autoriza acesso ao SISAF.

Contratos e tenants existentes de outros
produtos não devem ser modificados
durante a homologação do SISAF.

## 10. Homologação

Antes de liberar um tenant:

1. Confirmar identidade no Supabase Auth.
2. Confirmar vínculo da identidade no SISAF.
3. Verificar membership e permissões.
4. Confirmar contratação comercial.
5. Verificar provisionamento.
6. Executar testes de acesso autorizado.
7. Executar testes de acesso negado.
8. Registrar evidências dos testes.
9. Documentar a liberação.

Não ativar contratos apenas para
contornar falhas de autenticação.

## 11. Pendências

- Documentar o contrato completo da API.
- Confirmar códigos HTTP e respostas.
- Definir procedimentos de provisionamento.
- Definir procedimentos de suspensão.
- Definir fluxo de cancelamento.
- Documentar auditoria comercial.
- Implementar testes de integração contínuos.

## 12. Regra de continuidade

Antes de qualquer alteração comercial,
consultar o estado atual do Flaience Core.

Não presumir que os dados de homologação
permanecem iguais aos registrados aqui.

Mudanças de contratação devem ser
executadas em etapas controladas,
com possibilidade de auditoria.
