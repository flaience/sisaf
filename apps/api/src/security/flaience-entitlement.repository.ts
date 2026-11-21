import { Injectable } from '@nestjs/common';
import { readFileSync } from 'node:fs';
import { z } from 'zod';

import { getEnvironment } from '../config/env';

import type {
  ProductEntitlementRepository,
} from './product-entitlement.service';

const contractSchema = z.strictObject({
  produto: z.string(),
  situacao: z.string(),
  provisionamento_status: z.string(),
  tenant_id: z.uuid().nullable(),
  data_ativacao: z.iso.datetime({ offset: true }).nullable(),
  data_inativacao: z.iso.datetime({ offset: true }).nullable(),
});

const responseSchema = z.strictObject({
  contracts: z.array(contractSchema).max(10),
});

@Injectable()
export class FlaienceEntitlementRepository
  implements ProductEntitlementRepository {

  async findSisafByTenant(tenantId: string) {
    if (!z.uuid().safeParse(tenantId).success) {
      throw new Error('Invalid tenant identifier');
    }

    const env = getEnvironment();

    if (
      !env.FLAIENCE_ENTITLEMENT_URL ||
      !env.FLAIENCE_ENTITLEMENT_TOKEN_FILE
    ) {
      throw new Error(
        'Flaience entitlement integration not configured',
      );
    }

    const token = readFileSync(
      env.FLAIENCE_ENTITLEMENT_TOKEN_FILE,
      'utf8',
    ).trim();

    if (!token || /[\r\n]/.test(token)) {
      throw new Error(
        'Invalid Flaience service credential',
      );
    }

    const url = new URL(
      env.FLAIENCE_ENTITLEMENT_URL,
    );

    if (url.protocol !== 'https:') {
      throw new Error('HTTPS required');
    }

    url.searchParams.set('tenant_id', tenantId);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(5000),
      redirect: 'error',
    });

    if (!response.ok) {
      throw new Error(
        `Flaience entitlement HTTP ${response.status}`,
      );
    }

    const contentType =
      response.headers.get('content-type') ?? '';

    if (!contentType.toLowerCase().includes(
      'application/json',
    )) {
      throw new Error(
        'Unexpected Flaience response content type',
      );
    }

    if (!response.body) {
      throw new Error(
        'Flaience entitlement response body missing',
      );
    }

    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let totalBytes = 0;

    try {
      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        totalBytes += value.byteLength;

        if (totalBytes > 16384) {
          throw new Error(
            'Flaience entitlement response too large',
          );
        }

        chunks.push(value);
      }
    } finally {
      reader.releaseLock();
    }

    const bytes = new Uint8Array(totalBytes);
    let offset = 0;

    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }

    const raw = new TextDecoder(
      'utf-8',
      { fatal: true },
    ).decode(bytes);

    const parsed = responseSchema.parse(
      JSON.parse(raw),
    );

    return parsed.contracts;
  }
}
