# SISAF — Banco de Dados e Migrações

Atualizado em: 2026-12-03

## 1. Tecnologia

Banco: PostgreSQL
Provedor: Neon
ORM: Drizzle ORM

O banco é acessado pela API por meio de
credenciais fornecidas via Docker Secret.

Nunca registrar senhas ou URLs completas
contendo credenciais no repositório.

## 2. Separação de schemas

### public

Contém estruturas anteriores do SISAF.

Na última inspeção conhecida, havia
nove tabelas nesse schema.

Essas estruturas devem ser preservadas
até que exista um plano formal de migração
ou descontinuação.

### sisaf_core

Schema dedicado às estruturas centrais
de identidade, tenancy e autorização.

Tabelas conhecidas incluem:

- tenants
- identities
- tenant_memberships
- membership_permissions

Na última inspeção conhecida, o schema
possuía dez tabelas.

A definição completa deve ser conferida
nas migrações versionadas.

## 3. Identidades e tenants

A autenticação é realizada pelo
Supabase Auth central da Flaience.

O SISAF mantém seus próprios registros
de identidade e associações aos tenants.

A identidade é vinculada aos claims:

- issuer
- subject

A autorização depende das associações
e permissões registradas no SISAF.

Um JWT válido não concede automaticamente
acesso a qualquer tenant.

## 4. Migrações Drizzle

Diretório conhecido:

apps/api/drizzle-core/

Migrações iniciais:

- 0000_pale_big_bertha.sql
- 0001_tough_mentor.sql
- 0002_outstanding_dark_beast.sql

As três migrações foram executadas
no schema sisaf_core do Neon staging.

O resultado foi validado após a execução.

## 5. Histórico de migrações

Histórico legado:

drizzle.__drizzle_migrations

Histórico do SISAF Core:

drizzle.__sisaf_core_migrations

Na última validação conhecida:

- Histórico legado: 1 registro.
- Histórico SISAF Core: 3 registros.

Não modificar manualmente essas tabelas
sem procedimento de recuperação aprovado.

## 6. Backup antes das migrações

Foi criada uma branch de backup no Neon:

backup-antes-migracoes-sisaf

Sua existência foi validada durante
o procedimento original.

ATENÇÃO:
A disponibilidade atual, retenção e
adequação desse backup devem ser
verificadas antes de novas migrações.

Não presumir que ele substitui uma
política contínua de backup.

## 7. Tenant de homologação

Identificador:

49c486e5-ecdb-4310-8b92-c4b5bdea9e34

Nome:

Imobiliária Horizonte - Teste SISAF

Slug:

horizonte-teste-sisaf

Estado conhecido:

- Tenant criado.
- Nenhum membership inicialmente associado.
- Contrato comercial SISAF inativo.
- Provisionamento comercial pendente.

Essas condições devem ser verificadas
novamente antes de testes operacionais.

## 8. Ambiente isolado de testes

Foi utilizado um PostgreSQL temporário
para executar testes integrados.

Contêiner utilizado:

sisaf-pg-es256-test

Banco:

sisaf_v5_validation

A execução utilizou armazenamento
temporário e rede isolada, sem portas
publicadas na VPS.

Os testes de autenticação ES256,
autorização e isolamento entre tenants
foram aprovados nesse ambiente.

Não utilizar o banco operacional
para testes que criam registros.

## 9. Regras para novas migrações

Antes de executar:

1. Identificar o banco de destino.
2. Confirmar ambiente e credenciais.
3. Verificar o histórico de migrações.
4. Revisar os arquivos SQL.
5. Confirmar backup ou branch de recuperação.
6. Executar testes em banco isolado.
7. Planejar a execução operacional.
8. Validar o resultado após a migração.
9. Registrar a alteração na documentação.

## 10. Cuidados operacionais

Não executar comandos destrutivos
como tentativa genérica de correção.

Não alterar diretamente o banco do SISAG.

Não compartilhar credenciais.

Não assumir que o schema public
pode ser removido.

Não aplicar migrações repetidamente
sem conferir seu histórico.

## 11. Informações a complementar

- Dicionário completo das tabelas.
- Chaves primárias e estrangeiras.
- Índices e constraints.
- Estratégia de isolamento de dados.
- Política formal de backup e restauração.
- Estratégia de evolução dos schemas.
- Procedimento de provisionamento de tenants.

Esses detalhes deverão ser extraídos
das migrações e do código-fonte antes
de serem considerados definitivos.
