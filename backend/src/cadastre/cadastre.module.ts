import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CadastralParcel } from './entities/cadastral-parcel.entity';
import { CadastreService } from './cadastre.service';
import { CadastreResolver } from './cadastre.resolver';

@Module({
    imports: [TypeOrmModule.forFeature([CadastralParcel])],
    providers: [CadastreService, CadastreResolver],
    exports: [CadastreService],
})
export class CadastreModule { }
