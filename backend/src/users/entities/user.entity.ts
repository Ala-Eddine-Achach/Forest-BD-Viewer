import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToOne } from 'typeorm';
import { ObjectType, Field, ID } from '@nestjs/graphql';
import { MapState } from '../../map-state/entities/map-state.entity';

@ObjectType()
@Entity('users')
export class User {
    @Field(() => ID)
    @PrimaryGeneratedColumn()
    id: number;

    @Field()
    @Column({ unique: true })
    email: string;

    @Column({ name: 'password_hash' })
    passwordHash: string;

    @Field()
    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @Field()
    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;

    @Field({ nullable: true })
    @Column({ name: 'last_login', nullable: true })
    lastLogin?: Date;

    @Field(() => MapState, { nullable: true })
    @OneToOne(() => MapState, (mapState) => mapState.user)
    mapState?: MapState;
}
