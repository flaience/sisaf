import {
  Controller,
  Get,
  Req,
  UseGuards,
} from '@nestjs/common';

import {
  SecurityGuard,
  type AuthenticatedRequest,
} from './security.guard';

@Controller('auth')
@UseGuards(SecurityGuard)
export class AuthContextController {
  @Get('context')
  getContext(@Req() request: AuthenticatedRequest) {
    const context = request.securityContext;

    if (!context) {
      throw new Error('Contexto de seguranca ausente');
    }

    return {
      actor: context.actor,
      tenantId: context.tenantId,
      scope: context.scope,
      permissions: context.permissions,
    };
  }
}
