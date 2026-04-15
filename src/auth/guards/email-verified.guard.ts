import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class EmailVerifiedGuard implements CanActivate {
  constructor(private db: DatabaseService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const userId = request.user?.id;
    const email = request.body?.userId || request.params?.userId || request.user?.email;

    if (!userId && !email) {
      throw new ForbiddenException('Unable to determine user');
    }

    // For now, we'll accept email from request body or user object
    // You'd typically extract this from JWT token in the Authorization header
    if (email) {
      const user = await this.db.user.findUnique({
        where: { email },
      });

      if (!user) {
        throw new ForbiddenException('User not found');
      }

      if (!user.isEmailVerified) {
        throw new ForbiddenException(
          'Email verification required. Please verify your email in the dashboard before proceeding.'
        );
      }

      return true;
    }

    throw new ForbiddenException('Email verification required');
  }
}
