# SISAF — Documentação Técnica

Sistema Administrativo Financeiro da Flaience.

## Objetivo

Manter a documentação técnica, arquitetural e operacional
do SISAF versionada junto ao código-fonte.

## Documentos principais

- [Estado atual](ESTADO_ATUAL.md) — Situação do desenvolvimento e retomada.
- [Visão geral](01-VISAO-GERAL.md) — Objetivos e responsabilidades.
- [Arquitetura](02-ARQUITETURA.md) — Componentes e integrações.
- [Infraestrutura](03-INFRAESTRUTURA.md) — Docker, VPS e implantação.
- [Banco de dados](04-BANCO-DE-DADOS.md) — Schemas e migrações.
- [Segurança](05-SEGURANCA.md) — OIDC, JWT, tenants e permissões.
- [Integração Flaience Core](06-FLAIENCE-CORE.md).
- [Testes](07-TESTES.md).
- [Diário de desenvolvimento](DIARIO.md).
- [Decisões arquiteturais](adr/README.md).

## Regras

1. Atualizar ESTADO_ATUAL.md ao concluir etapas relevantes.
2. Registrar mudanças arquiteturais em adr/.
3. Documentar comandos de operação e recuperação.
4. Nunca registrar senhas, tokens ou conteúdos de secrets.
5. Conferir o estado real do sistema antes de atualizar documentos.
