import { HttpStatusCode } from 'axios';
import { NotFoundError } from '../../errors/NotFoundError';
import { InternalServerError } from '../../errors/InternalServerError';
import { IPokemon, IPokemonProvider, ITranslator, TranslationMode } from '../../shared/types';
import { ICacheService } from '../cache/types';
import { IPokemonService } from './types';
import { log } from '../../shared/log';

export class PokemonService implements IPokemonService {
    private readonly CACHE_TTL = 3_600_000; // 1 hour

    constructor(
        private readonly pokemonProvider: IPokemonProvider,
        private readonly translator: ITranslator,
        private readonly cacheService: ICacheService,
    ) {}

    public async getPokemon(name: string): Promise<IPokemon> {
        const standardizedName = this.standardizeName(name);
        const key = `pokemon:${standardizedName}`;

        const supplier = async () => {
            return await this.pokemonProvider.getPokemon(standardizedName).catch((err) => {
                if (err.response?.status === HttpStatusCode.NotFound) {
                    throw new NotFoundError(`Pokemon not found — ${standardizedName}`);
                }

                log.error({ msg: 'Failed to get pokemon', err, pokemonName: standardizedName });

                throw new InternalServerError();
            });
        };

        return this.cacheService.get(key, supplier, this.CACHE_TTL);
    }

    public async getTranslatedPokemon(name: string): Promise<IPokemon> {
        const standardizedName = this.standardizeName(name);
        const key = `pokemon:translated:${standardizedName}`;

        const supplier = async () => {
            const pokemon = await this.getPokemon(standardizedName);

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
            log.warn({ msg: 'Failed to translate description', err, text, translationMode: mode });
        }

        return text;
    }

    private standardizeName(name: string): string {
        return name.toLowerCase();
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