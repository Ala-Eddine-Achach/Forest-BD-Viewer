import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { ObjectType, Field, ID } from '@nestjs/graphql';
import { Department } from './department.entity';

@ObjectType()
@Entity('communes')
export class Commune {
    @Field(() => ID)
    @PrimaryGeneratedColumn()
    id: number;

    @Field()
    @Column({ unique: true })
    code: string;

    @Field()
    @Column()
    name: string;

    @Field()
    @Column({ name: 'department_code' })
    departmentCode: string;

    @Column({ type: 'geometry', spatialFeatureType: 'MultiPolygon', srid: 4326, nullable: true })
    geometry: string;

    @Field(() => String, { nullable: true })
    geojson?: string;

    @ManyToOne(() => Department, (department) => department.communes)
    @JoinColumn({ name: 'department_code', referencedColumnName: 'code' })
    department?: Department;
}
