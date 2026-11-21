const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const {
  FlaienceEntitlementRepository,
} = require('../dist/security/flaience-entitlement.repository');

const tenantId =
  '11111111-1111-4111-8111-111111111111';

const temp = fs.mkdtempSync(
  path.join(os.tmpdir(), 'sisaf-entitlement-'),
);

const tokenFile = path.join(temp, 'service-token');

fs.writeFileSync(
  tokenFile,
  'test-service-credential',
  { mode: 0o600 },
);

const originalFetch = global.fetch;
const originalUrl = process.env.FLAIENCE_ENTITLEMENT_URL;
const originalTokenFile =
  process.env.FLAIENCE_ENTITLEMENT_TOKEN_FILE;

const repository = new FlaienceEntitlementRepository();

const contract = {
  produto: 'sisaf',
  situacao: 'ativo',
  provisionamento_status: 'concluido',
  tenant_id: tenantId,
  data_ativacao: null,
  data_inativacao: null,
};

function setResponse(status, body, contentType = 'application/json') {
  global.fetch = async () => new Response(
    typeof body === 'string' ? body : JSON.stringify(body),
    {
      status,
      headers: { 'content-type': contentType },
    },
  );
}

async function expectFailure(label, fn) {
  await assert.rejects(fn);
  console.log(label);
}

async function main() {
  process.env.FLAIENCE_ENTITLEMENT_URL =
    'https://flaience.example.invalid/internal/entitlements/sisaf';

  process.env.FLAIENCE_ENTITLEMENT_TOKEN_FILE =
    tokenFile;

  // 1. Resposta valida e parametros de seguranca.
  let requestChecked = false;

  global.fetch = async (url, options) => {
    const parsed = new URL(url);

    assert.equal(parsed.protocol, 'https:');
    assert.equal(parsed.searchParams.get('tenant_id'), tenantId);
    assert.equal(
      options.headers.Authorization,
      'Bearer test-service-credential',
    );
    assert.equal(options.redirect, 'error');
    assert.ok(options.signal);

    requestChecked = true;

    return Response.json({
      contracts: [contract],
    });
  };

  const valid = await repository.findSisafByTenant(tenantId);

  assert.equal(requestChecked, true);
  assert.deepEqual(valid, [contract]);

  console.log('FLAIENCE_REPOSITORY_VALID_RESPONSE_OK');

  // 2. Contratacao inexistente.
  setResponse(200, { contracts: [] });

  assert.deepEqual(
    await repository.findSisafByTenant(tenantId),
    [],
  );

  console.log('FLAIENCE_REPOSITORY_EMPTY_OK');

  // 3. Tenant invalido.
  await expectFailure(
    'FLAIENCE_REPOSITORY_INVALID_TENANT_OK',
    () => repository.findSisafByTenant('invalid-id'),
  );

  // 4. Credencial ausente.
  delete process.env.FLAIENCE_ENTITLEMENT_TOKEN_FILE;

  await expectFailure(
    'FLAIENCE_REPOSITORY_MISSING_CREDENTIAL_OK',
    () => repository.findSisafByTenant(tenantId),
  );

  process.env.FLAIENCE_ENTITLEMENT_TOKEN_FILE =
    tokenFile;

  // 5. HTTP 401.
  setResponse(401, { error: 'Unauthorized' });

  await expectFailure(
    'FLAIENCE_REPOSITORY_HTTP_401_OK',
    () => repository.findSisafByTenant(tenantId),
  );

  // 6. HTTP 500.
  setResponse(500, { error: 'Unavailable' });

  await expectFailure(
    'FLAIENCE_REPOSITORY_HTTP_500_OK',
    () => repository.findSisafByTenant(tenantId),
  );

  // 7. Conteudo nao JSON.
  setResponse(200, 'Invalid response', 'text/plain');

  await expectFailure(
    'FLAIENCE_REPOSITORY_CONTENT_TYPE_OK',
    () => repository.findSisafByTenant(tenantId),
  );

  // 8. JSON malformado.
  setResponse(200, '{invalid-json');

  await expectFailure(
    'FLAIENCE_REPOSITORY_INVALID_JSON_OK',
    () => repository.findSisafByTenant(tenantId),
  );

  // 9. Estrutura de resposta invalida.
  setResponse(200, { unexpected: true });

  await expectFailure(
    'FLAIENCE_REPOSITORY_INVALID_SCHEMA_OK',
    () => repository.findSisafByTenant(tenantId),
  );

  // 10. Resposta acima do limite.
  setResponse(200, {
    contracts: [],
    padding: 'X'.repeat(20000),
  });

  await expectFailure(
    'FLAIENCE_REPOSITORY_RESPONSE_LIMIT_OK',
    () => repository.findSisafByTenant(tenantId),
  );

  // 11. Falha de rede.
  global.fetch = async () => {
    throw new Error('Simulated network failure');
  };

  await expectFailure(
    'FLAIENCE_REPOSITORY_NETWORK_FAILURE_OK',
    () => repository.findSisafByTenant(tenantId),
  );

  // 12. Timeout simulado.
  global.fetch = async () => {
    throw new DOMException(
      'Simulated timeout',
      'TimeoutError',
    );
  };

  await expectFailure(
    'FLAIENCE_REPOSITORY_TIMEOUT_OK',
    () => repository.findSisafByTenant(tenantId),
  );

  console.log('FLAIENCE_REPOSITORY_TESTS_OK');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => {
    global.fetch = originalFetch;

    if (originalUrl === undefined) {
      delete process.env.FLAIENCE_ENTITLEMENT_URL;
    } else {
      process.env.FLAIENCE_ENTITLEMENT_URL = originalUrl;
    }

    if (originalTokenFile === undefined) {
      delete process.env.FLAIENCE_ENTITLEMENT_TOKEN_FILE;
    } else {
      process.env.FLAIENCE_ENTITLEMENT_TOKEN_FILE =
        originalTokenFile;
    }

    fs.rmSync(temp, {
      recursive: true,
      force: true,
    });
  });
