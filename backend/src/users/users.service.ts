import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(User)
        private readonly usersRepository: Repository<User>,
    ) { }

    async findByEmail(email: string): Promise<User | null> {
        return this.usersRepository.findOne({
            where: { email },
            relations: ['mapState'],
        });
    }

    async findById(id: number): Promise<User | null> {
        return this.usersRepository.findOne({
            where: { id },
            relations: ['mapState'],
        });
    }

    async create(email: string, passwordHash: string): Promise<User> {
        const user = this.usersRepository.create({
            email,
            passwordHash,
        });
        return this.usersRepository.save(user);
    }

    async updateLastLogin(userId: number): Promise<void> {
        await this.usersRepository.update(userId, {
            lastLogin: new Date(),
        });
    }

    async emailExists(email: string): Promise<boolean> {
        const count = await this.usersRepository.count({ where: { email } });
        return count > 0;
    }
}
