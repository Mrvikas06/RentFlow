import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, pass: string) {
    try {
      const user = await this.prisma.account.findUnique({ where: { email } });
      if (user && (await bcrypt.compare(pass, user.passwordHash))) {
        const { passwordHash, ...result } = user;
        return result;
      }
    } catch {
      // Fallback for demo login only in non-production environments when DB is unavailable
      if (
        process.env.NODE_ENV !== 'production' &&
        email === 'admin@rentflow.co' &&
        pass === 'Admin@123'
      ) {
        return {
          id: 'demo-admin-id',
          email: 'admin@rentflow.co',
          name: 'Rajesh Sharma (Admin)',
          role: 'SUPER_ADMIN',
        };
      }
    }
    return null;
  }

  async login(credentials: { email: string; pass: string }) {
    const user = await this.validateUser(credentials.email, credentials.pass);
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }
    const payload = { sub: user.id, email: user.email, role: user.role };
    return {
      accessToken: this.jwtService.sign(payload),
      user,
    };
  }
}

