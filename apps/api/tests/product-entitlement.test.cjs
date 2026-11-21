const assert = require('node:assert/strict');

const {
  hasProductAccess,
} = require('../dist/security/product-entitlement');

const tenantId =
  '11111111-1111-4111-8111-111111111111';

const otherTenantId =
  '22222222-2222-4222-8222-222222222222';

const now = new Date('2026-11-15T12:00:00Z');

const valid = {
  produto: 'sisaf',
  situacao: 'ativo',
  provisionamento_status: 'concluido',
  tenant_id: tenantId,
  data_ativacao: '2026-11-01T00:00:00Z',
  data_inativacao: null,
};

function check(label, entitlement, expected) {
  assert.equal(
    hasProductAccess(entitlement, tenantId, now),
    expected,
    label,
  );

  console.log(label);
}

check('ENTITLEMENT_ACTIVE_OK', valid, true);

check(
  'ENTITLEMENT_WRONG_PRODUCT_DENIED_OK',
  { ...valid, produto: 'sisag' },
  false,
);

check(
  'ENTITLEMENT_INACTIVE_DENIED_OK',
  { ...valid, situacao: 'inativo' },
  false,
);

for (const status of ['pendente', 'processando', 'erro']) {
  check(
    `ENTITLEMENT_${status.toUpperCase()}_DENIED_OK`,
    { ...valid, provisionamento_status: status },
    false,
  );
}

check(
  'ENTITLEMENT_CROSS_TENANT_DENIED_OK',
  { ...valid, tenant_id: otherTenantId },
  false,
);

check(
  'ENTITLEMENT_FUTURE_DENIED_OK',
  { ...valid, data_ativacao: '2026-12-01T00:00:00Z' },
  false,
);

check(
  'ENTITLEMENT_EXPIRED_DENIED_OK',
  { ...valid, data_inativacao: '2026-11-14T00:00:00Z' },
  false,
);

check(
  'ENTITLEMENT_INVALID_DATE_DENIED_OK',
  { ...valid, data_ativacao: 'invalid-date' },
  false,
);

check(
  'ENTITLEMENT_MISSING_DENIED_OK',
  null,
  false,
);

check(
  'ENTITLEMENT_NO_TENANT_DENIED_OK',
  { ...valid, tenant_id: null },
  false,
);

check(
  'ENTITLEMENT_NO_ACTIVATION_DATE_OK',
  { ...valid, data_ativacao: null },
  true,
);

console.log('PRODUCT_ENTITLEMENT_TESTS_OK');
