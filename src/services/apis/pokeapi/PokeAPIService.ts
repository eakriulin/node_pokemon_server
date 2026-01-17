import { AxiosInstance, AxiosResponse } from 'axios';
import { IPokemon, IPokemonProvider } from '../../../shared/types';
import { APIService } from '../APIService';
import { IGetPokemonSpeciesResponse } from './types';

export class PokeAPIService extends APIService implements IPokemonProvider {
    private readonly LANGUAGE = 'en';

    constructor (private readonly client: AxiosInstance) {
        super();
    }

    public async getPokemon(name: string): Promise<IPokemon> {
        const { data } = await this.withRetry<AxiosResponse<IGetPokemonSpeciesResponse>>(() => this.client.get(`/pokemon-species/${name}`)).catch((err) => {
            console.log({err});
            throw new Error('Failed to get pokemon');
        });

        return this.mapPokemonSpeciesResponse(name, data);
    }

    private mapPokemonSpeciesResponse(name: string, response: IGetPokemonSpeciesResponse): IPokemon {
        const flavorTextEntry = (response.flavor_text_entries || []).find((entry) => entry.language?.name === this.LANGUAGE);

        return {
            name: response.name || name,
            description: flavorTextEntry?.flavor_text?.replace(/[\n\f\r\t\v]+/g, ' ') || 'Unknown',
            habitat: response.habitat?.name || 'unknown',
            isLegendary: response.is_legendary || false,
        };
    }
}