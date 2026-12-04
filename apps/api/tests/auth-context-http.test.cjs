const assert = require('node:assert/strict');

const { Module, ForbiddenException,
  UnauthorizedException,
  ServiceUnavailableException } = require('@nestjs/common');

const { NestFactory } = require('@nestjs/core');
const { FastifyAdapter } = require('@nestjs/platform-fastify');

const { AuthContextController } =
  require('../dist/security/auth-context.controller');
const { SecurityGuard } =
  require('../dist/security/security.guard');
const { SecurityContextResolverService } =
  require('../dist/security/security-context-resolver.service');
const { ProductEntitlementService } =
  require('../dist/security/product-entitlement.service');

const tenantId = '11111111-1111-4111-8111-111111111111';
const otherTenant = '22222222-2222-4222-8222-222222222222';

let entitlementMode = 'allowed';
let entitlementCalls = 0;

const expectedContext = {
  actor: { id: 'test-user', type: 'user' },
  tenantId,
  scope: { companyIds: [], branchIds: [] },
  permissions: ['people:read'],
};

class TestModule {}

Module({
  controllers: [AuthContextController],
  providers: [
    SecurityGuard,
    {
      provide: SecurityContextResolverService,
      useValue: {
        async resolve(token, requestedTenant) {
          if (token !== 'valid-token') {
            throw new UnauthorizedException();
          }
          if (requestedTenant !== tenantId) {
            throw new ForbiddenException();
          }
          return expectedContext;
        },
      },
    },
    {
      provide: ProductEntitlementService,
      useValue: {
        async assertAccess(requestedTenant) {
          entitlementCalls++;
          assert.equal(requestedTenant, tenantId);
          if (entitlementMode === 'denied') {
            throw new ForbiddenException('Contrato inativo');
          }
          if (entitlementMode === 'unavailable') {
            throw new ServiceUnavailableException();
          }
        },
      },
    },
  ],
})(TestModule);

async function main() {
  const app = await NestFactory.create(
    TestModule,
    new FastifyAdapter(),
    { logger: ['error'] },
  );

  await app.init();
  await app.getHttpAdapter().getInstance().ready();

  try {
    const server = app.getHttpAdapter().getInstance();
    const url = '/auth/context';

    const missing = await server.inject({
      method: 'GET', url,
    });
    assert.equal(missing.statusCode, 401);
    console.log('AUTH_CONTEXT_MISSING_TOKEN_OK');

    const invalidTenant = await server.inject({
      method: 'GET', url,
      headers: { authorization: 'Bearer valid-token' },
    });
    assert.equal(invalidTenant.statusCode, 400);
    console.log('AUTH_CONTEXT_MISSING_TENANT_OK');

    const invalidToken = await server.inject({
      method: 'GET', url,
      headers: {
        authorization: 'Bearer invalid-token',
        'x-tenant-id': tenantId,
      },
    });
    assert.equal(invalidToken.statusCode, 401);
    console.log('AUTH_CONTEXT_INVALID_TOKEN_OK');

    const crossTenant = await server.inject({
      method: 'GET', url,
      headers: {
        authorization: 'Bearer valid-token',
        'x-tenant-id': otherTenant,
      },
    });
    assert.equal(crossTenant.statusCode, 403);
    console.log('AUTH_CONTEXT_CROSS_TENANT_DENIED_OK');

    const headers = {
      authorization: 'Bearer valid-token',
      'x-tenant-id': tenantId,
    };

    entitlementMode = 'denied';
    const denied = await server.inject({
      method: 'GET', url, headers,
    });
    assert.equal(denied.statusCode, 403);
    assert.ok(!denied.body.includes('permissions'));
    console.log('AUTH_CONTEXT_INACTIVE_CONTRACT_DENIED_OK');

    entitlementMode = 'unavailable';
    const unavailable = await server.inject({
      method: 'GET', url, headers,
    });
    assert.equal(unavailable.statusCode, 503);
    console.log('AUTH_CONTEXT_CORE_UNAVAILABLE_DENIED_OK');

    entitlementMode = 'allowed';
    const allowed = await server.inject({
      method: 'GET', url, headers,
    });
    assert.equal(allowed.statusCode, 200);
    assert.deepEqual(JSON.parse(allowed.body), expectedContext);
    console.log('AUTH_CONTEXT_AUTHORIZED_OK');

    assert.equal(entitlementCalls, 3);
    console.log('AUTH_CONTEXT_HTTP_TESTS_OK');
  } finally {
    await app.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
