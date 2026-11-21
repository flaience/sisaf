require('reflect-metadata');

const assert = require('node:assert/strict');

const {
  Module,
} = require('@nestjs/common');

const {
  MODULE_METADATA,
} = require('@nestjs/common/constants');

const {
  NestFactory,
} = require('@nestjs/core');

const {
  SecurityModule,
} = require('../dist/security/security.module');

const {
  ProductEntitlementService,
} = require('../dist/security/product-entitlement.service');

const {
  FlaienceEntitlementRepository,
} = require(
  '../dist/security/flaience-entitlement.repository'
);

const tenantId =
  '11111111-1111-4111-8111-111111111111';

const validContract = {
  produto: 'sisaf',
  situacao: 'ativo',
  provisionamento_status: 'concluido',
  tenant_id: tenantId,
  data_ativacao: null,
  data_inativacao: null,
};

async function main() {
  const providers = Reflect.getMetadata(
    MODULE_METADATA.PROVIDERS,
    SecurityModule,
  );

  const entitlementProvider = providers.find(
    (provider) =>
      provider?.provide === ProductEntitlementService,
  );

  assert.ok(
    entitlementProvider,
    'ProductEntitlementService nao registrado',
  );

  assert.deepEqual(
    entitlementProvider.inject,
    [FlaienceEntitlementRepository],
  );

  console.log(
    'FLAIENCE_NESTJS_PROVIDER_REGISTERED_OK',
  );

  const repositoryMock = {
    calls: 0,

    async findSisafByTenant(requestedTenant) {
      this.calls++;

      assert.equal(requestedTenant, tenantId);

      return [validContract];
    },
  };

  class TestSecurityModule {}

  Module({
    providers: [
      {
        provide: FlaienceEntitlementRepository,
        useValue: repositoryMock,
      },
      entitlementProvider,
    ],
  })(TestSecurityModule);

  const app = await NestFactory.createApplicationContext(
    TestSecurityModule,
    { logger: false },
  );

  try {
    const service = app.get(
      ProductEntitlementService,
    );

    assert.ok(
      service instanceof ProductEntitlementService,
    );

    console.log(
      'FLAIENCE_NESTJS_DEPENDENCY_INJECTION_OK',
    );

    await service.assertAccess(tenantId);

    assert.equal(repositoryMock.calls, 1);

    console.log(
      'FLAIENCE_NESTJS_VALID_ACCESS_OK',
    );

    repositoryMock.findSisafByTenant =
      async () => [];

    await assert.rejects(
      service.assertAccess(tenantId),
      (error) => error?.getStatus?.() === 403,
    );

    console.log(
      'FLAIENCE_NESTJS_DENIED_ACCESS_OK',
    );

    repositoryMock.findSisafByTenant =
      async () => {
        throw new Error('Central unavailable');
      };

    await assert.rejects(
      service.assertAccess(tenantId),
      (error) => error?.getStatus?.() === 503,
    );

    console.log(
      'FLAIENCE_NESTJS_FAIL_CLOSED_OK',
    );

    console.log(
      'FLAIENCE_NESTJS_INTEGRATION_TESTS_OK',
    );
  } finally {
    await app.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
