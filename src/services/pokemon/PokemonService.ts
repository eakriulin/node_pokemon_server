import { HttpStatusCode } from 'axios';
import { NotFoundError } from '../../errors/NotFoundError';
import { InternalServerError } from '../../errors/InternalServerError';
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

    public async getPokemon(name: string): Promise<IPokemon> {
        const key = `pokemon:${name}`;
        
        const supplier = async () => {
            return await this.pokemonProvider.getPokemon(name).catch((err) => {
                if (err.response?.status === HttpStatusCode.NotFound) {
                    throw new NotFoundError(`Pokemon not found — ${name}`);
                }

                console.error({
                    msg: 'Failed to get pokemon',
                    err,
                    pokemonName: name,
                });
    
                throw new InternalServerError();
            });
        };

        return this.cacheService.get(key, supplier, this.CACHE_TTL);
    }

    public async getTranslatedPokemon(name: string): Promise<IPokemon> {
        const key = `pokemon:translated:${name}`;

        const supplier = async () => {
            const pokemon = await this.getPokemon(name);

            const mode = this.getTranslationMode(pokemon);

            return {
                ...pokemon,
                description: await this.safeTranslate(pokemon.description, mode),
            };
        };

        return this.cacheService.get(key, supplier, this.CACHE_TTL);
    }

    private async safeTranslate(text: string, mode: TranslationMode): Promise<string> {
        try {
            return await this.translator.translate(text, mode); 
        } catch (err) {
            console.warn({
                msg: 'Failed to translate description',
                err,
                mode,
            });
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