import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { TypeOrmModule } from '@nestjs/typeorm';
import { join } from 'path';
import { GraphQLJSONObject } from 'graphql-type-json';

import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ForestModule } from './forest/forest.module';
import { CadastreModule } from './cadastre/cadastre.module';
import { GeographyModule } from './geography/geography.module';
import { MapStateModule } from './map-state/map-state.module';

@Module({
    imports: [
        // Configuration
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: '.env',
        }),

        // GraphQL
        GraphQLModule.forRoot<ApolloDriverConfig>({
            driver: ApolloDriver,
            autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
            sortSchema: true,
            playground: true,
            resolvers: { JSONObject: GraphQLJSONObject },
            context: ({ req, res }) => ({ req, res }),
        }),

        // Database
        TypeOrmModule.forRootAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => ({
                type: 'postgres',
                url: configService.get<string>('DATABASE_URL'),
                autoLoadEntities: true,
                synchronize: false, // We use init-db.sql for schema
                logging: configService.get<string>('NODE_ENV') === 'development',
            }),
        }),

        // Feature modules
        AuthModule,
        UsersModule,
        ForestModule,
        CadastreModule,
        GeographyModule,
        MapStateModule,
    ],
})
export class AppModule { }
