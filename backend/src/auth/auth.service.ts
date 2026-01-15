import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { RegisterInput } from './dto/register.input';
import { LoginInput } from './dto/login.input';
import * as bcrypt from 'bcrypt';
import Redis from 'ioredis';
import { ConfigService } from '@nestjs/config';
import { User } from '../users/entities/user.entity';
import { AuthPayload } from './dto/auth-payload';

@Injectable()
export class AuthService {
    private readonly redis: Redis;

    constructor(
        private readonly usersService: UsersService,
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService,
    ) {
        this.redis = new Redis(this.configService.get('REDIS_URL'));
    }

    async validateUser(email: string, pass: string): Promise<User | null> {
        const user = await this.usersService.findByEmail(email);
        if (user && (await bcrypt.compare(pass, user.passwordHash))) {
            return user;
        }
        return null;
    }

    async validateUserById(id: number): Promise<User | null> {
        return this.usersService.findById(id);
    }

    async login(loginInput: LoginInput): Promise<AuthPayload> {
        const user = await this.validateUser(loginInput.email, loginInput.password);
        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        await this.usersService.updateLastLogin(user.id);
        return this.generateTokens(user);
    }

    async register(registerInput: RegisterInput): Promise<AuthPayload> {
        const existingUser = await this.usersService.findByEmail(registerInput.email);
        if (existingUser) {
            throw new BadRequestException('User already exists');
        }

        const hashedPassword = await bcrypt.hash(registerInput.password, 10);
        const user = await this.usersService.create(registerInput.email, hashedPassword);

        return this.generateTokens(user);
    }

    async refreshToken(token: string): Promise<AuthPayload> {
        try {
            const payload = this.jwtService.verify(token, {
                secret: this.configService.get('JWT_REFRESH_SECRET'),
            });

            const userIdKey = await this.redis.get(`refresh_token:${token}`);
            if (!userIdKey || parseInt(userIdKey) !== payload.sub) {
                throw new UnauthorizedException('Invalid refresh token');
            }

            const user = await this.usersService.findById(parseInt(userIdKey));
            if (!user) {
                throw new UnauthorizedException('User found');
            }

            // Invalidate old refresh token
            await this.redis.del(`refresh_token:${token}`);

            return this.generateTokens(user);
        } catch {
            throw new UnauthorizedException('Invalid refresh token');
        }
    }

    async logout(user: User): Promise<boolean> {
        return true;
    }

    private async generateTokens(user: User): Promise<AuthPayload> {
        const payload = { email: user.email, sub: user.id };

        const accessToken = this.jwtService.sign(payload, {
            secret: this.configService.get('JWT_ACCESS_SECRET'),
            expiresIn: '15m',
        });

        const refreshToken = this.jwtService.sign(payload, {
            secret: this.configService.get('JWT_REFRESH_SECRET'),
            expiresIn: '7d',
        });

        // Store refresh token in Redis
        await this.redis.set(
            `refresh_token:${refreshToken}`,
            user.id,
            'EX',
            7 * 24 * 60 * 60, // 7 days
        );

        return {
            accessToken,
            refreshToken,
            user,
        };
    }
}
