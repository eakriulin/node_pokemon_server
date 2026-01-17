import { IPokemon, IPokemonProvider, ITranslator, TranslationMode } from '../../shared/types';
import { ICacheService } from '../cache/types';
import { IPokemonService } from './types';

export class PokemonService implements IPokemonService {
    private readonly CACHE_TTL = 3_600_000; // 1 hour

    constructor(
        private readonly pokemonProvider: IPokemonProvider,
        private readonly translator: ITranslator,
        private readonly cacheService: ICacheService,
    ) {}

    public async get(name: string): Promise<IPokemon> {
        const key = `pokemon:${name}`;
        const supplier = async () => this.pokemonProvider.getPokemon(name);

        return this.cacheService.get(key, supplier, this.CACHE_TTL);
    }

    public async getTranslated(name: string): Promise<IPokemon> {
        const key = `pokemon:translated:${name}`;

        const supplier = async () => {
            const pokemon = await this.get(name);

            const mode = this.getTranslationMode(pokemon);
            pokemon.description = await this.safeTranslate(pokemon.description, mode);

            return pokemon;
        };

        return this.cacheService.get(key, supplier, this.CACHE_TTL);
    }

    private async safeTranslate(text: string, mode: TranslationMode): Promise<string> {
        try {
            return await this.translator.translate(text, mode); 
        } catch (err) {
            console.log({msg: 'Failed to translate description', err})
        }

        return text;
    }

    private getTranslationMode(pokemon: IPokemon): TranslationMode {
        switch (pokemon.habitat) {
            case 'cave':
                return 'yoda';
            default:
                return 'shakespeare';
        }
    }
}