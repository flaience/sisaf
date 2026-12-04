# ADR-0001 — Separação entre identidade, autorização e licenciamento

Data: 2026-12-03
Status: Aceita

## 1. Contexto

O ecossistema Flaience possui diferentes produtos,
incluindo SISAF e SISAG.

Um mesmo cliente comercial poderá contratar
múltiplos produtos, com usuários, permissões
e operações distintas.

É necessário centralizar a identidade dos usuários
sem permitir que a autenticação em um produto
conceda acesso automático aos demais.

Também é necessário separar os direitos comerciais
dos controles operacionais de cada sistema.

## 2. Decisão

Adotar três responsabilidades independentes.

### Autenticação — Supabase Auth Flaience

Responsável por verificar a identidade.

O SISAF valida tokens JWT emitidos pelo
Supabase Auth central da Flaience.

Características:

- JWT ES256.
- JWKS remoto HTTPS.
- Validação de issuer e audience.
- Identificação pelos claims iss e sub.

### Autorização — Cada produto

Cada produto mantém suas próprias regras.

No SISAF, a autorização considera:

- Identidade.
- Tenant.
- Membership.
- Situação da identidade e da associação.
- Permissões.
- Escopo de empresas e filiais.

Um JWT válido não concede acesso automático.

### Licenciamento — Flaience Core

Responsável por verificar o direito comercial
de utilização de cada produto.

O SISAF consulta o entitlement comercial
correspondente ao tenant solicitado.

Na ausência de autorização comercial válida,
o acesso deve ser negado.

## 3. Fluxo de acesso no SISAF

1. Receber JWT e X-Tenant-Id.
2. Validar a assinatura e os claims do JWT.
3. Identificar o usuário no SISAF.
4. Verificar seu membership no tenant.
5. Resolver permissões e escopos.
6. Consultar o entitlement no Flaience Core.
7. Autorizar ou negar a operação.

As permissões específicas da funcionalidade
também devem ser verificadas antes da execução.

## 4. Alternativas consideradas

### Autenticação independente em cada produto

Evitaria uma dependência central, mas
dificultaria a gestão unificada de identidades.

### Autorização totalmente centralizada no Core

Simplificaria parte da administração, mas
aumentaria o acoplamento entre produtos e
suas regras operacionais específicas.

### Autorização baseada somente no JWT

Reduziria consultas, mas não garantiria
a validação atualizada de memberships,
permissões e direitos comerciais.

## 5. Consequências

### Benefícios

- Identidade centralizada.
- Produtos operacionalmente independentes.
- Isolamento entre tenants.
- Licenciamento comercial separado.
- Controle de permissões por produto.
- Possibilidade de expansão do ecossistema.

### Custos e riscos

- Dependência da autoridade de autenticação.
- Dependência do Flaience Core para entitlement.
- Necessidade de sincronizar o ciclo de vida
  das identidades entre os sistemas.
- Maior complexidade de testes integrados.
- Necessidade de políticas de disponibilidade,
  auditoria e recuperação.

## 6. Regras de segurança

- Utilizar validação criptográfica de JWT.
- Não confiar apenas no X-Tenant-Id informado.
- Não conceder acesso sem membership válido.
- Não dispensar a autorização comercial.
- Adotar fail-closed em caso de falha de validação.
- Não armazenar secrets no repositório.

## 7. Estado da implementação

No SISAF:

- Validação JWT ES256 implementada.
- Integração OIDC configurada.
- AuthorizationService implementado.
- SecurityGuard implementado.
- Verificação de entitlement implementada.
- Testes automatizados aprovados.
- Endpoint /auth/context em desenvolvimento.

A homologação operacional completa
de acesso com JWT real ainda está pendente.

No SISAG:

A autenticação operacional atual permanece
inalterada. Sua migração para a identidade
centralizada será uma decisão e implantação
separadas.

## 8. Referências

- docs/02-ARQUITETURA.md
- docs/05-SEGURANCA.md
- docs/06-FLAIENCE-CORE.md
- docs/ESTADO_ATUAL.md

## 9. Evolução

Mudanças relevantes nesta decisão exigem
revisão documentada, testes e avaliação
de compatibilidade entre os produtos.
