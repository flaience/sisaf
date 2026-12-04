# SISAF — Segurança, Autenticação e Autorização

Atualizado em: 2026-12-03

## 1. Princípios

O SISAF adota os seguintes princípios:

- Segurança por padrão.
- Isolamento entre tenants.
- Autenticação centralizada.
- Autorização independente por produto.
- Verificação comercial de entitlement.
- Falha segura (fail-closed).
- Validação criptográfica dos tokens.
- Privilégio mínimo.

Autenticação, autorização e licenciamento
são responsabilidades distintas.

## 2. Autoridade de autenticação

A autenticação centralizada utiliza
Supabase Auth do projeto Flaience.

Projeto:
xvghbsktiwsewupsnwap

Issuer:
https://xvghbsktiwsewupsnwap.supabase.co/auth/v1

Audience:
authenticated

JWKS:
https://xvghbsktiwsewupsnwap.supabase.co/auth/v1/.well-known/jwks.json

Algoritmo aceito pelo SISAF:
ES256

O projeto Supabase pode anunciar outros
algoritmos em seus metadados OIDC.

Isso não altera a política do SISAF,
que valida exclusivamente ES256.

## 3. Validação de JWT

Componente:
TokenVerifierService

O verificador utiliza JWKS remoto
e valida criptograficamente o JWT.

São verificados:

- Assinatura.
- Algoritmo.
- Issuer.
- Audience.
- Expiração.
- Claims obrigatórios.

Tokens inválidos são rejeitados.

O SISAF não deve confiar apenas
no conteúdo decodificado do JWT.

## 4. Configuração OIDC

Variáveis necessárias:

OIDC_ISSUER
OIDC_AUDIENCE
OIDC_JWKS_URI

As três variáveis precisam estar
configuradas conjuntamente.

Issuer e JWKS exigem HTTPS.

A ausência da configuração provoca
bloqueio da autenticação.

Configurações incompletas são rejeitadas
pela validação do ambiente.

## 5. Identidade

A identidade autenticada é identificada
pelos claims:

- iss
- sub

O SISAF mantém sua própria representação
da identidade no banco PostgreSQL.

Não utilizar diretamente o e-mail
como chave primária de autorização.

## 6. Autorização por tenant

O SecurityContextResolverService
encaminha a identidade autenticada
ao AuthorizationService.

O AuthorizationService resolve:

- Identidade.
- Membership.
- Tenant.
- Situação da associação.
- Escopo de empresas.
- Escopo de filiais.
- Permissões.

Uma identidade autenticada não recebe
acesso automático aos tenants.

## 7. SecurityContext

Estrutura conhecida:

actor:
  id
  type

tenantId

scope:
  companyIds
  branchIds

permissions

Permissões inicialmente definidas:

- people:read
- people:create
- people:update
- people:share
- people:delete

## 8. SecurityGuard

O SecurityGuard exige:

Authorization: Bearer TOKEN

X-Tenant-Id: UUID

Fluxo:

1. Validar cabeçalho Authorization.
2. Validar X-Tenant-Id.
3. Verificar JWT.
4. Resolver identidade e membership.
5. Resolver contexto de autorização.
6. Verificar entitlement comercial.
7. Disponibilizar SecurityContext.

A ausência de autorização válida
impede a execução da rota protegida.

## 9. Licenciamento comercial

Componente:
ProductEntitlementService

O SISAF consulta o Flaience Core
para determinar se o tenant possui
direito comercial de acesso.

Contrato inativo:
acesso negado.

Serviço de entitlement indisponível:
acesso negado.

Não liberar acesso por falha de
comunicação com o Flaience Core.

## 10. Segredos e credenciais

Secrets conhecidos:

- sisaf_neon_staging_v2
- flaience_core_service_token_v1

Nunca registrar:

- Conteúdo dos Docker Secrets.
- Senhas.
- JWTs.
- Refresh tokens.
- Credenciais de banco.
- Tokens internos de serviço.

## 11. Testes já realizados

Foram validados:

- JWT ES256 válido.
- Assinatura adulterada.
- Token expirado.
- Issuer inválido.
- Audience inválido.
- Rejeição de RS256.
- JWKS com chave desconhecida.
- HTTPS JWKS.
- Isolamento entre tenants.
- Membership inexistente.
- Identidade inativa.
- Membership inativo.
- Contrato comercial inativo.
- Flaience Core indisponível.

Um JWT real do Supabase Flaience
foi autenticado e validado com ES256.

## 12. Endpoint de contexto

Endpoint em desenvolvimento:

GET /auth/context

Controller:
AuthContextController

Proteção:
SecurityGuard

A resposta planejada contém:

- actor
- tenantId
- scope
- permissions

Estado em 03/12/2026:

- Implementado localmente.
- Compilação aprovada.
- Testes HTTP simulados aprovados.
- Ainda não implantado operacionalmente.

## 13. Limitações e pendências

A implementação atual ainda requer:

- Teste operacional de autorização com JWT real.
- Verificação de identidade e membership reais.
- Validação de contrato comercial ativo
  em homologação controlada.
- Revisão dos endpoints futuros.
- Política formal de auditoria.
- Monitoramento de eventos de segurança.

Não confundir sucesso em testes simulados
com homologação operacional completa.

## 14. Separação em relação ao SISAG

O SISAG utiliza sua própria autenticação
operacional atualmente.

Sua migração para o Supabase Auth
central da Flaience é planejada,
mas não foi executada.

Não modificar a autenticação do SISAG
como consequência de mudanças no SISAF.
