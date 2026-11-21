const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { performance } = require('node:perf_hooks');

const {
  FlaienceEntitlementRepository,
} = require(
  '../dist/security/flaience-entitlement.repository'
);

const tenantId =
  '11111111-1111-4111-8111-111111111111';

async function main() {
  const temp = fs.mkdtempSync(
    path.join(os.tmpdir(), 'sisaf-timeout-'),
  );

  const tokenFile = path.join(temp, 'token');
  fs.writeFileSync(tokenFile, 'local-test-token', {
    mode: 0o600,
  });

  const originalFetch = global.fetch;
  const originalUrl =
    process.env.FLAIENCE_ENTITLEMENT_URL;
  const originalToken =
    process.env.FLAIENCE_ENTITLEMENT_TOKEN_FILE;

  const server = http.createServer((req, res) => {
    // Envia os cabecalhos e o inicio da resposta,
    // mas nao conclui o corpo.
    res.writeHead(200, {
      'content-type': 'application/json',
    });
    res.write('{"contracts":[');

    // O servidor permanece aguardando.
    // O cliente deve interromper a leitura.
  });

  try {
    await new Promise((resolve) => {
      server.listen(0, '127.0.0.1', resolve);
    });

    const port = server.address().port;

    process.env.FLAIENCE_ENTITLEMENT_URL =
      'https://flaience.example.invalid/internal/entitlements/sisaf';

    process.env.FLAIENCE_ENTITLEMENT_TOKEN_FILE =
      tokenFile;

    // Apenas no teste, redireciona a requisicao
    // para o servidor HTTP local.
    // O repositorio continua exigindo URL HTTPS.
    global.fetch = (url, options) => {
      const requested = new URL(url);

      assert.equal(requested.protocol, 'https:');
      assert.equal(
        requested.searchParams.get('tenant_id'),
        tenantId,
      );

      const local = new URL(
        `http://127.0.0.1:${port}/test`,
      );

      return originalFetch(local, options);
    };

    const repository =
      new FlaienceEntitlementRepository();

    const started = performance.now();

    await assert.rejects(
      repository.findSisafByTenant(tenantId),
      (error) =>
        error?.name === 'AbortError' ||
        error?.name === 'TimeoutError',
    );

    const elapsed = performance.now() - started;

    assert.ok(
      elapsed >= 3500 && elapsed < 8000,
      `Timeout fora do limite esperado: ${elapsed}ms`,
    );

    console.log(
      'FLAIENCE_REAL_NETWORK_TIMEOUT_OK',
    );

    console.log(
      'FLAIENCE_STREAM_ABORT_OK',
    );

    console.log(
      'FLAIENCE_TIMEOUT_INTEGRATION_OK',
    );
  } finally {
    global.fetch = originalFetch;

    if (originalUrl === undefined) {
      delete process.env.FLAIENCE_ENTITLEMENT_URL;
    } else {
      process.env.FLAIENCE_ENTITLEMENT_URL =
        originalUrl;
    }

    if (originalToken === undefined) {
      delete process.env.FLAIENCE_ENTITLEMENT_TOKEN_FILE;
    } else {
      process.env.FLAIENCE_ENTITLEMENT_TOKEN_FILE =
        originalToken;
    }

    server.closeAllConnections();

    await new Promise((resolve) => {
      server.close(resolve);
    });

    fs.rmSync(temp, {
      recursive: true,
      force: true,
    });
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
