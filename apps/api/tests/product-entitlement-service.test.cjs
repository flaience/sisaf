const assert = require('node:assert/strict');

const {
  ProductEntitlementService,
} = require('../dist/security/product-entitlement.service');

const tenantId =
  '11111111-1111-4111-8111-111111111111';

const otherTenantId =
  '22222222-2222-4222-8222-222222222222';

const valid = {
  produto: 'sisaf',
  situacao: 'ativo',
  provisionamento_status: 'concluido',
  tenant_id: tenantId,
  data_ativacao: null,
  data_inativacao: null,
};

function createService(contracts) {
  return new ProductEntitlementService({
    async findSisafByTenant() {
      return contracts;
    },
  });
}

async function expectDenied(label, contracts, status) {
  const service = createService(contracts);

  await assert.rejects(
    service.assertAccess(tenantId),
    (error) => error?.getStatus?.() === status,
  );

  console.log(label);
}

async function main() {
  const service = createService([valid]);

  await service.assertAccess(tenantId);

  console.log('ENTITLEMENT_SERVICE_ACTIVE_OK');

  await expectDenied(
    'ENTITLEMENT_SERVICE_MISSING_DENIED_OK',
    [],
    403,
  );

  await expectDenied(
    'ENTITLEMENT_SERVICE_DUPLICATE_DENIED_OK',
    [valid, valid],
    403,
  );

  await expectDenied(
    'ENTITLEMENT_SERVICE_INACTIVE_DENIED_OK',
    [{ ...valid, situacao: 'inativo' }],
    403,
  );

  await expectDenied(
    'ENTITLEMENT_SERVICE_PENDING_DENIED_OK',
    [{
      ...valid,
      provisionamento_status: 'pendente',
    }],
    403,
  );

  await expectDenied(
    'ENTITLEMENT_SERVICE_CROSS_TENANT_DENIED_OK',
    [{
      ...valid,
      tenant_id: otherTenantId,
    }],
    403,
  );

  const failingService = new ProductEntitlementService({
    async findSisafByTenant() {
      throw new Error('Simulated central database failure');
    },
  });

  await assert.rejects(
    failingService.assertAccess(tenantId),
    (error) => error?.getStatus?.() === 503,
  );

  console.log('ENTITLEMENT_SERVICE_UNAVAILABLE_OK');

  await assert.rejects(
    service.assertAccess(''),
    (error) => error?.getStatus?.() === 403,
  );

  console.log('ENTITLEMENT_SERVICE_MISSING_TENANT_OK');
  console.log('PRODUCT_ENTITLEMENT_SERVICE_TESTS_OK');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
