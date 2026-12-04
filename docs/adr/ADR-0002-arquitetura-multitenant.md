# ADR-0002 — Arquitetura Multi-Tenant do SISAF

Data: 2026-12-03
Status: Aceita

## 1. Contexto

O SISAF deve atender múltiplos clientes
e organizações utilizando uma plataforma
compartilhada.

Cada organização poderá possuir:

- Usuários.
- Empresas.
- Filiais.
- Pessoas.
- Produtos e serviços.
- Dados administrativos e financeiros.
- Permissões e políticas próprias.

É necessário garantir isolamento lógico
entre diferentes organizações.

## 2. Decisão

Adotar uma arquitetura multi-tenant
com identificação explícita do tenant
e validação de autorização no servidor.

O tenant representa o contexto
operacional de isolamento dos dados.

A autenticação centralizada não
substitui a autorização por tenant.

## 3. Identidades

A identidade do usuário é determinada
pela autoridade de autenticação Flaience.

A identificação considera:

- issuer
- subject

Uma identidade pode, conforme suas
associações autorizadas, participar
de diferentes tenants.

Essa possibilidade não implica acesso
automático entre organizações.

## 4. Memberships

Os memberships representam os vínculos
entre identidades e tenants.

A autorização deve considerar:

- Existência do vínculo.
- Situação do vínculo.
- Identidade ativa.
- Tenant solicitado.
- Permissões concedidas.

Um usuário sem membership válido
não deve acessar recursos do tenant.

## 5. Escopos operacionais

O SecurityContext contém:

actor
tenantId
scope
permissions

O scope contempla:

- companyIds
- branchIds

Esses escopos permitem limitar
as operações às empresas e filiais
autorizadas ao usuário.

A existência de um membership não
deve dispensar a verificação dos
escopos aplicáveis à operação.

## 6. Identificação do tenant

As rotas protegidas utilizam:

X-Tenant-Id

O valor deve ser um UUID válido.

O cabeçalho identifica o tenant
solicitado, mas não comprova
a autorização do usuário.

O servidor deve validar o vínculo
entre a identidade e esse tenant.

## 7. Isolamento de dados

As consultas e operações devem
respeitar o tenant autorizado.

O isolamento não pode depender
somente de filtros enviados pelo cliente.

O backend deve impedir acesso
cruzado entre organizações.

Permissões e escopos precisam
ser aplicados também na camada
de serviços e acesso aos dados.

## 8. Banco de dados

O SISAF utiliza PostgreSQL no Neon.

O schema sisaf_core contém estruturas
de identidade, tenants e autorização.

Tabelas conhecidas:

- tenants
- identities
- tenant_memberships
- membership_permissions

A estrutura completa deve ser
consultada nas migrações Drizzle.

Esta ADR não pressupõe isolamento
físico por banco de dados separado
para cada tenant.

## 9. Licenciamento comercial

O tenant operacional é associado
ao controle comercial realizado
pelo Flaience Core.

A autorização depende de duas
condições independentes:

1. O usuário possuir acesso interno.
2. O tenant possuir entitlement válido.

Nenhuma dessas condições substitui
a outra.

## 10. Alternativas consideradas

### Banco exclusivo por tenant

Pode proporcionar isolamento físico
mais forte, mas aumenta o custo
operacional e a complexidade inicial.

### Autorização somente no frontend

É insuficiente, pois o cliente não
é uma autoridade confiável.

### Tenant determinado apenas pelo JWT

Limitaria cenários de usuários com
acesso autorizado a múltiplos tenants
e exigiria estratégias específicas
de troca de contexto.

## 11. Consequências

Benefícios:

- Infraestrutura compartilhada.
- Menor custo operacional inicial.
- Controle explícito de acesso.
- Suporte a múltiplas organizações.
- Permissões e escopos por tenant.
- Evolução independente dos produtos.

Riscos:

- Falhas de filtragem podem provocar
  exposição de dados entre tenants.
- Consultas precisam aplicar
  corretamente os contextos de acesso.
- Testes de isolamento são obrigatórios.
- Operações administrativas exigem
  atenção especial aos privilégios.

## 12. Controles obrigatórios

- Validar JWT.
- Validar X-Tenant-Id.
- Validar membership.
- Validar permissões.
- Validar escopos aplicáveis.
- Validar entitlement comercial.
- Rejeitar acessos cruzados.
- Testar cenários negativos.

## 13. Testes realizados

Foram aprovados testes de:

- Membership válido.
- Membership inexistente.
- Membership inativo.
- Identidade inativa.
- Isolamento entre tenants.
- Escopo de empresa.
- Ausência de permissões.
- Tentativa de acesso cruzado.

Os testes não substituem a
necessidade de revisão das
consultas futuras de negócio.

## 14. Pendências

- Formalizar políticas de isolamento
  em todas as entidades de negócio.
- Definir controles de auditoria.
- Avaliar Row-Level Security quando
  aplicável à arquitetura.
- Documentar operações administrativas
  entre tenants.
- Validar escopos em novos módulos.
- Criar testes de isolamento para
  cada funcionalidade adicionada.

## 15. Referências

- docs/02-ARQUITETURA.md
- docs/04-BANCO-DE-DADOS.md
- docs/05-SEGURANCA.md
- docs/adr/ADR-0001-identidade-autorizacao-licenciamento.md
