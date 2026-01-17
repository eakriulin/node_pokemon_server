import { IPokemon, IPokemonProvider } from '../../shared/types';
import { IPokemonService } from './types';

export class PokemonService implements IPokemonService {
    constructor(private readonly pokemonProvider: IPokemonProvider) {}

    public async get(name: string): Promise<IPokemon> {
        return this.pokemonProvider.getPokemon(name);
    }

    public async getTranslated(name: string): Promise<IPokemon> {
        const pokemon = await this.get(name);

        // tbd...

        return pokemon;
    }
}