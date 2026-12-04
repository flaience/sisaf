# ADR-0003 — Deploy com Docker Swarm, GHCR e Rollback

Data: 2026-12-03
Status: Aceita

## 1. Contexto

O SISAF precisa de uma infraestrutura que
permita implantação controlada, recuperação
de falhas e evolução gradual.

O ambiente inicial utiliza uma VPS Contabo,
compartilhada com outros serviços do
ecossistema Flaience.

A atualização do SISAF não deve modificar
indevidamente os serviços do SISAG ou
do Flaience Core.

## 2. Decisão

Utilizar:

- Docker Swarm para orquestração.
- GitHub para versionamento.
- GitHub Actions para CI.
- GHCR para distribuição de imagens.
- Docker Secrets para credenciais.
- Healthcheck para monitoramento.
- Política de rollback para falhas de atualização.

## 3. Serviço operacional

Nome:

sisaf_api

Repositório:

github.com/flaience/sisaf

Imagem:

ghcr.io/flaience/sisaf-api

A API utiliza Node.js 24, NestJS e Fastify.

## 4. Identificação das versões

As imagens devem ser identificadas
preferencialmente pelo SHA completo
do commit Git.

Não assumir que uma tag abreviada
foi publicada no GHCR.

Antes do deploy, verificar:

- Commit correto.
- Pipeline aprovado.
- Imagem disponível.
- Estado atual do serviço.

## 5. Atualizações

Configuração operacional conhecida:

- Réplicas: 1.
- Update order: start-first.
- Failure action: rollback.
- Update monitor: 60 segundos.

A atualização start-first procura iniciar
a nova tarefa antes de interromper a anterior.

Isso reduz, mas não elimina, o risco
de indisponibilidade.

## 6. Healthcheck

Endpoint utilizado:

GET /health/ready

A verificação confirma:

- Aplicação HTTP respondendo.
- Conexão PostgreSQL disponível.

Configuração conhecida:

- Intervalo: 15 segundos.
- Timeout: 7 segundos.
- Tentativas: 3.
- Start period: 30 segundos.

Esse Healthcheck não comprova sozinho
o funcionamento de todas as integrações,
incluindo autenticação OIDC e Flaience Core.

## 7. Rollback

O Swarm está configurado para iniciar
rollback quando uma atualização falha.

Entretanto, o rollback automático possui
limitações:

- Não detecta todos os erros de negócio.
- Pode não detectar problemas de autorização.
- Não substitui testes após o deploy.
- Não reverte automaticamente migrações SQL.
- Pode haver breve indisponibilidade.

Qualquer rollback manual deve ser
precedido de diagnóstico e confirmação
da imagem anteriormente utilizada.

## 8. Incidente registrado

Durante o deploy da autenticação ES256,
foi utilizada uma tag abreviada de commit:

025c845

O Swarm rejeitou a tarefa porque
não encontrou a imagem correspondente.

Erro observado:

No such image

O rollback preservou a tarefa anterior,
que permaneceu saudável.

O deploy foi corrigido utilizando
o SHA completo do commit.

## 9. Procedimento antes do deploy

1. Identificar a branch e o commit.
2. Revisar as alterações.
3. Executar os testes.
4. Confirmar aprovação do CI.
5. Confirmar imagem no GHCR.
6. Verificar configuração do serviço.
7. Confirmar secrets e redes.
8. Confirmar Healthcheck operacional.
9. Avaliar dependências e migrações.
10. Preparar estratégia de recuperação.

## 10. Procedimento após o deploy

1. Confirmar convergência do Swarm.
2. Confirmar a imagem implantada.
3. Verificar a saúde do contêiner.
4. Consultar /health.
5. Consultar /health/ready.
6. Validar as integrações afetadas.
7. Verificar logs sem expor credenciais.
8. Registrar resultado e commit.
9. Atualizar a documentação operacional.

## 11. Alternativas consideradas

### Execução manual sem orquestração

Seria mais simples inicialmente, mas
ofereceria menor padronização para
atualizações e recuperação.

### Kubernetes

Oferece recursos avançados de orquestração,
mas introduziria maior complexidade
operacional para o estágio inicial.

### Imagens identificadas apenas por latest

Facilitaria alguns comandos, mas
prejudicaria rastreabilidade e rollback.

## 12. Consequências

Benefícios:

- Implantação padronizada.
- Identificação precisa das versões.
- Monitoramento de saúde.
- Recuperação de falhas de atualização.
- Separação de configurações sensíveis.
- Integração com CI.

Riscos:

- Dependência da VPS.
- Uma réplica operacional.
- Possíveis interrupções durante atualização.
- Necessidade de administrar imagens e redes.
- Necessidade de procedimentos de backup.
- Rollback limitado diante de mudanças
  incompatíveis no banco de dados.

## 13. Pendências

- Formalizar estratégia de múltiplas réplicas.
- Documentar integralmente o Traefik.
- Validar recuperação após falha da VPS.
- Definir política de retenção de imagens.
- Formalizar backups e restauração.
- Criar procedimentos de desastre.
- Avaliar monitoramento e alertas.

## 14. Referências

- docs/03-INFRAESTRUTURA.md
- docs/07-TESTES.md
- docs/ESTADO_ATUAL.md
- docs/DIARIO.md
