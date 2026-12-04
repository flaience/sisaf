# SISAF — Testes e Homologação

Atualizado em: 2026-12-03

## 1. Objetivo

Garantir que alterações no SISAF não comprometam:

- Autenticação JWT ES256.
- Autorização de usuários.
- Isolamento entre tenants.
- Permissões e escopos.
- Contratos comerciais.
- Integridade do banco de dados.
- Disponibilidade da API.

## 2. Ambiente de execução

A API utiliza Node.js 24.

Na VPS Contabo, os testes locais são
executados utilizando contêineres Docker.

Diretório do projeto:

/opt/sisaf

Diretório da API:

apps/api

## 3. Compilação

Comando:

docker run --rm \
  --network none \
  -v "$PWD/apps/api:/app" \
  -w /app \
  node:24-bookworm-slim \
  npm run build

Executar a partir de /opt/sisaf.

## 4. Suíte de segurança

Script:

npm run test:security

Inclui testes de:

- Configuração OIDC.
- JWT e validação criptográfica.
- JWKS.
- Resolução do contexto de segurança.
- SecurityGuard.
- Segurança HTTP.

Comando:

docker run --rm \
  --network none \
  -v "$PWD/apps/api:/app" \
  -w /app \
  node:24-bookworm-slim \
  sh -c 'npm run test:security'

## 5. Testes JWT ES256

Arquivo:

tests/jwt-crypto.test.cjs

Cenários validados:

- Assinatura válida.
- Token adulterado.
- Token expirado.
- Issuer incorreto.
- Audience incorreto.
- Algoritmo incorreto.
- Rejeição explícita de RS256.

## 6. Testes JWKS

Arquivo:

tests/jwks.integration.cjs

Verificações:

- Token assinado por chave confiável.
- Chave desconhecida.
- Identificador kid desconhecido.

## 7. Testes HTTPS

Arquivo:

tests/token-verifier-https.test.cjs

Utiliza certificados temporários de teste.

A validação TLS deve permanecer habilitada.

Não desabilitar a verificação de certificados
para fazer os testes passarem.

## 8. Testes integrados com PostgreSQL

Arquivos conhecidos:

tests/authorization.integration.cjs
tests/security-e2e.integration.cjs

Esses testes utilizam um PostgreSQL real.

Ambiente isolado anteriormente utilizado:

Contêiner:
sisaf-pg-es256-test

Banco:
sisaf_v5_validation

Os testes foram aprovados nesse ambiente.

ATENÇÃO:

Não executar esses testes contra o Neon
operacional, pois podem criar e modificar
registros de homologação.

Confirmar a existência e a preparação
do banco descartável antes de repetir.

## 9. Teste de segurança E2E

Resultados aprovados:

E2E_MISSING_TOKEN_OK
E2E_JWT_JWKS_POSTGRES_OK
E2E_CROSS_TENANT_DENIED_OK
E2E_INVALID_TOKEN_DENIED_OK
SECURITY_E2E_INTEGRATION_OK

O teste utilizou JWT ES256, JWKS HTTPS
e PostgreSQL isolado.

## 10. Testes de autorização

Resultados aprovados incluem:

AUTHORIZATION_VALID_MEMBERSHIP_OK
AUTHORIZATION_COMPANY_SCOPE_OK
AUTHORIZATION_TENANT_ISOLATION_OK
AUTHORIZATION_EMPTY_PERMISSIONS_OK
AUTHORIZATION_NO_MEMBERSHIP_OK
JWT_DATABASE_AUTHORIZATION_OK
JWT_CROSS_TENANT_DENIED_OK
AUTHORIZATION_INACTIVE_MEMBERSHIP_OK
AUTHORIZATION_INACTIVE_IDENTITY_OK
AUTHORIZATION_INTEGRATION_OK

## 11. Teste HTTP de contexto autenticado

Endpoint em desenvolvimento:

GET /auth/context

Arquivo:

tests/auth-context-http.test.cjs

Cenários aprovados:

AUTH_CONTEXT_MISSING_TOKEN_OK
AUTH_CONTEXT_MISSING_TENANT_OK
AUTH_CONTEXT_INVALID_TOKEN_OK
AUTH_CONTEXT_CROSS_TENANT_DENIED_OK
AUTH_CONTEXT_INACTIVE_CONTRACT_DENIED_OK
AUTH_CONTEXT_CORE_UNAVAILABLE_DENIED_OK
AUTH_CONTEXT_AUTHORIZED_OK
AUTH_CONTEXT_HTTP_TESTS_OK

Esses testes utilizam dependências simuladas.

Não substituem a homologação operacional
com JWT real e serviços integrados.

## 12. Validação com Supabase Flaience

Foi criado um usuário exclusivo
para homologação.

Um JWT real foi obtido e validado.

Resultados confirmados:

AUTH_HTTP=200
JWT_ALG=ES256
JWT_KID_PRESENTE=true
JWT_AUD="authenticated"
JWT_ASSINATURA_ES256_VALIDADA

O issuer também foi confirmado.

Não armazenar JWTs, senhas ou refresh tokens
nos arquivos de documentação.

## 13. Integração contínua

Repositório:

github.com/flaience/sisaf

Branch de desenvolvimento:

develop/setup-inicial

O commit 025c845, referente à adaptação
para ES256, teve o GitHub Actions aprovado.

A aprovação de um commit anterior não
comprova a aprovação de alterações futuras.

Sempre conferir o CI do commit específico.

## 14. Homologação antes do deploy

Checklist:

1. Compilar a API.
2. Executar testes de segurança.
3. Executar testes integrados relevantes.
4. Confirmar isolamento dos bancos de teste.
5. Revisar alterações com git diff.
6. Verificar arquivos não rastreados.
7. Criar commit controlado.
8. Publicar a branch correta.
9. Confirmar aprovação do CI.
10. Confirmar imagem no GHCR.
11. Verificar Healthcheck operacional.
12. Planejar atualização e rollback.
13. Executar deploy controlado.
14. Validar a API após implantação.

## 15. Pendência de continuidade

A documentação foi priorizada antes
de concluir a integração do teste
auth-context-http.test.cjs à suíte.

Marco de retomada:

AUTH_CONTEXT_INTEGRADO_A_SUITE

Antes de continuar:

1. Verificar o script test:security
   em apps/api/package.json.
2. Confirmar se o novo teste já foi incluído.
3. Integrar apenas se ainda estiver ausente.
4. Executar novamente a suíte completa.
5. Revisar o Git antes do commit.

## 16. Cuidados de segurança

Nunca executar testes destrutivos
no banco operacional.

Não usar credenciais reais em fixtures.

Não publicar logs com tokens ou senhas.

Não ativar contratos comerciais
somente para contornar falhas de teste.

Não implantar código sem revisão e CI.

## 17. Testes futuros

- Homologação HTTP com JWT real.
- Auditoria das permissões.
- Testes de provisionamento.
- Testes de suspensão comercial.
- Testes de recuperação de falhas.
- Testes de concorrência.
- Testes de integração entre produtos.

Esses cenários devem ser implementados
e validados conforme a evolução do SISAF.
