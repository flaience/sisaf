import {
  ForbiddenException,
  ServiceUnavailableException,
} from '@nestjs/common';

import {
  hasProductAccess,
  type ProductEntitlement,
} from './product-entitlement';

export interface ProductEntitlementRepository {
  findSisafByTenant(
    tenantId: string,
  ): Promise<ProductEntitlement[]>;
}

export class ProductEntitlementService {
  constructor(
    private readonly repository:
      ProductEntitlementRepository,
  ) {}

  async assertAccess(
    tenantId: string,
  ): Promise<void> {
    if (!tenantId) {
      throw new ForbiddenException(
        'Tenant nao informado',
      );
    }

    let contracts: ProductEntitlement[];

    try {
      contracts =
        await this.repository.findSisafByTenant(
          tenantId,
        );
    } catch {
      throw new ServiceUnavailableException(
        'Nao foi possivel verificar a contratacao',
      );
    }

    // Nenhuma contratacao ou multiplas contratacoes
    // para o mesmo tenant devem bloquear o acesso.
    if (
      !Array.isArray(contracts) ||
      contracts.length !== 1
    ) {
      throw new ForbiddenException(
        'Contratacao SISAF indisponivel',
      );
    }

    const contract = contracts[0];

    if (!hasProductAccess(contract, tenantId)) {
      throw new ForbiddenException(
        'Contratacao SISAF sem acesso autorizado',
      );
    }
  }
}
