import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Logger,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { fromNodeHeaders } from "better-auth/node";
import { IS_PUBLIC_KEY } from "@/common/decorators/public.decorator";
import { PrismaService } from "@/prisma.service";
import { getBetterAuthInstance } from "./auth";

@Injectable()
export class AuthGuard implements CanActivate {
  private readonly logger = new Logger(AuthGuard.name);

  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest();

    try {
      const auth = getBetterAuthInstance();
      const session = await auth.api.getSession({
        headers: fromNodeHeaders(request.headers),
      });

      if (session && session.user) {
        let dbUser = await this.prisma.users.findUnique({
          where: { email: session.user.email },
        });

        if (!dbUser) {
          dbUser = await this.prisma.users.create({
            data: {
              email: session.user.email,
              name: session.user.name || session.user.email.split("@")[0],
              avatar_url: session.user.image,
            },
          });
        }

        request.user = dbUser;
        request.session = session.session;
        return true;
      }
    } catch (error) {
      this.logger.warn(
        `Better auth session lookup failed: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }

    throw new UnauthorizedException("Unauthorized: Valid session cookie required");
  }
}
