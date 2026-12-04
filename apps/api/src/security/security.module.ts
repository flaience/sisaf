import { Module } from '@nestjs/common';
import { AuthContextController } from './auth-context.controller';
import {
  FlaienceEntitlementRepository,
} from './flaience-entitlement.repository';
import {
  ProductEntitlementService,
} from './product-entitlement.service';
import { SecurityGuard } from './security.guard';
import { SecurityContextResolverService } from './security-context-resolver.service';
import { AuthorizationService } from './authorization.service';
import { TokenVerifierService } from './token-verifier.service';

@Module({
  controllers: [AuthContextController],
  providers: [
    SecurityGuard,
    TokenVerifierService,
    AuthorizationService,
    SecurityContextResolverService,
    FlaienceEntitlementRepository,
    {
      provide: ProductEntitlementService,
      useFactory: (
        repository: FlaienceEntitlementRepository,
      ) => new ProductEntitlementService(repository),
      inject: [FlaienceEntitlementRepository],
    },
  ],
  exports: [
    SecurityContextResolverService,
    SecurityGuard,
    ProductEntitlementService,
  ],
})
export class SecurityModule {}
