import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn, UpdateDateColumn } from 'typeorm';
import { ObjectType, Field, ID, Float } from '@nestjs/graphql';
import { User } from '../../users/entities/user.entity';
import { GraphQLJSONObject } from 'graphql-type-json';

@ObjectType()
@Entity('user_map_states')
export class MapState {
    @Field(() => ID)
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ name: 'user_id' })
    userId: number;

    @Field(() => Float)
    @Column({ type: 'double precision' })
    longitude: number;

    @Field(() => Float)
    @Column({ type: 'double precision' })
    latitude: number;

    @Field(() => Float)
    @Column({ type: 'double precision' })
    zoom: number;

    @Field(() => GraphQLJSONObject, { nullable: true })
    @Column({ type: 'jsonb', nullable: true })
    filters?: Record<string, unknown>;

    @Field()
    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;

    @OneToOne(() => User, (user) => user.mapState)
    @JoinColumn({ name: 'user_id' })
    user?: User;
}
