export interface ProductEntitlement {
  produto: string;
  situacao: string;
  provisionamento_status: string;
  tenant_id: string | null;
  data_ativacao: string | Date | null;
  data_inativacao: string | Date | null;
}

function validDate(
  value: string | Date | null,
): number | null {
  if (value === null) return null;

  const time = new Date(value).getTime();

  return Number.isFinite(time) ? time : NaN;
}

export function hasProductAccess(
  entitlement: ProductEntitlement | null,
  tenantId: string,
  now: Date = new Date(),
): boolean {
  if (!entitlement || !tenantId) {
    return false;
  }

  if (
    entitlement.produto !== 'sisaf' ||
    entitlement.situacao !== 'ativo' ||
    entitlement.provisionamento_status !== 'concluido' ||
    entitlement.tenant_id !== tenantId
  ) {
    return false;
  }

  const currentTime = now.getTime();

  if (!Number.isFinite(currentTime)) {
    return false;
  }

  const activation = validDate(
    entitlement.data_ativacao,
  );

  const deactivation = validDate(
    entitlement.data_inativacao,
  );

  if (
    activation !== null &&
    (!Number.isFinite(activation) ||
      currentTime < activation)
  ) {
    return false;
  }

  if (
    deactivation !== null &&
    (!Number.isFinite(deactivation) ||
      currentTime >= deactivation)
  ) {
    return false;
  }

  return true;
}
