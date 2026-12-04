# SISAF — Infraestrutura Operacional

Atualizado em: 2026-12-03

## 1. Ambiente

Hospedagem: VPS Contabo
Orquestração: Docker Swarm
Repositório: github.com/flaience/sisaf
Registro de imagens: ghcr.io/flaience/sisaf-api

Serviço operacional:
sisaf_api

Diretório do projeto:
/opt/sisaf

Branch de desenvolvimento:
develop/setup-inicial

## 2. Tecnologias

- Node.js 24
- NestJS
- Fastify
- PostgreSQL
- Neon
- Drizzle ORM
- Docker
- Docker Swarm
- GitHub Actions
- GHCR

## 3. Serviços do ecossistema

Serviços conhecidos:

- sisaf_api
- flaience-core_api
- sisag_app-frontend
- sisag_postgres
- sisag_traefik

ATENÇÃO:
O SISAG é um sistema operacional independente.
Não modificar seus serviços ou banco ao implantar
atualizações do SISAF.

## 4. Banco de dados

O SISAF utiliza PostgreSQL no Neon.

A conexão operacional é fornecida ao serviço
por Docker Secret.

Secret conhecido:
sisaf_neon_staging_v2

Nunca registrar o conteúdo da conexão
ou suas credenciais na documentação.

## 5. Integração com Flaience Core

A comunicação com o Flaience Core utiliza
rede interna e autenticação por token de serviço.

Secret conhecido:
flaience_core_service_token_v1

O conteúdo desse secret não deve ser
registrado no Git.

## 6. Imagens Docker

As imagens da API são publicadas no GHCR.

Utilizar preferencialmente tags correspondentes
ao SHA completo do commit Git.

Exemplo:

COMMIT=$(git rev-parse HEAD)

docker manifest inspect \
  "ghcr.io/flaience/sisaf-api:$COMMIT"

Não presumir que a tag abreviada exista.

## 7. Atualização do serviço

Antes de atualizar:

1. Confirmar os testes locais.
2. Confirmar a aprovação do GitHub Actions.
3. Confirmar a existência da imagem no GHCR.
4. Verificar a saúde do serviço atual.
5. Conferir a configuração de rollback.
6. Verificar os secrets e as redes.

Comando de atualização, sujeito à
validação do commit e do ambiente:

docker service update \
  --image "ghcr.io/flaience/sisaf-api:$COMMIT" \
  --detach=false \
  sisaf_api

ATENÇÃO:
Esse comando modifica o serviço operacional.
Nunca executar sem confirmar o SHA e
a disponibilidade da imagem correta.

## 8. Healthcheck

Endpoint:
/health/ready

A verificação consulta a prontidão da API
e a conexão com o PostgreSQL.

Configuração validada:

Intervalo: 15 segundos
Timeout: 7 segundos
Tentativas: 3
Período inicial: 30 segundos

A consulta utiliza o próprio Node.js
dentro do contêiner.

## 9. Estratégia de atualização

Configuração verificada:

Réplicas: 1
Update order: start-first
Failure action: rollback
Update monitor: 60 segundos

O rollback automático não garante a
detecção de falhas funcionais de negócio.

Verificar endpoints e integrações após
qualquer atualização.

## 10. Incidente conhecido

Durante a implantação da autenticação ES256,
foi utilizada uma tag abreviada de commit.

O Docker Swarm rejeitou a tarefa:

No such image

O mecanismo de rollback preservou a
versão operacional anterior.

A implantação foi repetida utilizando
o SHA completo do commit, com sucesso.

Lição operacional:
Verificar a tag publicada no GHCR antes
de atualizar o serviço.

## 11. Verificações operacionais

Estado do serviço:

docker service ps sisaf_api

Imagem configurada:

docker service inspect sisaf_api \
  --format '{{.Spec.TaskTemplate.ContainerSpec.Image}}'

Saúde dos contêineres:

docker ps \
  --filter label=com.docker.swarm.service.name=sisaf_api \
  --format 'NOME={{.Names}} STATUS={{.Status}}'

## 12. Recuperação

Em caso de falha:

1. Não repetir automaticamente o deploy.
2. Consultar docker service ps --no-trunc.
3. Identificar a tarefa com falha.
4. Verificar logs e mensagem de erro.
5. Confirmar a imagem operacional.
6. Confirmar o Healthcheck.
7. Avaliar a necessidade de rollback manual.

Não executar exclusões, alterações de secrets
ou migrações como tentativa genérica de reparo.

## 13. Pontos pendentes de documentação

- Identificação nominal das redes overlay.
- Arquivos de stack utilizados na implantação.
- Configuração de roteamento Traefik.
- Procedimento detalhado de recuperação.
- Estratégia de backup e restauração.
- Política de retenção das imagens.

Esses itens devem ser confirmados diretamente
na infraestrutura antes de serem documentados
como definitivos.
