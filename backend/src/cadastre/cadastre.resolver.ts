import { Resolver, Query, Args } from '@nestjs/graphql';
import { CadastreService } from './cadastre.service';
import { CadastralParcel } from './entities/cadastral-parcel.entity';
import { BoundsInput } from '../forest/dto/forest-query.input';

@Resolver(() => CadastralParcel)
export class CadastreResolver {
    constructor(private readonly cadastreService: CadastreService) { }

    @Query(() => [CadastralParcel])
    async getCadastralParcels(@Args('bounds') bounds: BoundsInput): Promise<CadastralParcel[]> {
        return this.cadastreService.getCadastralParcelsInBounds(bounds);
    }

    @Query(() => [CadastralParcel])
    async getCadastralParcelsByCommune(
        @Args('communeCode') communeCode: string,
    ): Promise<CadastralParcel[]> {
        return this.cadastreService.getCadastralParcelsByCommune(communeCode);
    }
}
