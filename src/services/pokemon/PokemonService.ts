import { IPokemon, IPokemonProvider, ITranslator, TranslationMode } from '../../shared/types';
import { IPokemonService } from './types';

export class PokemonService implements IPokemonService {
    constructor(
        private readonly pokemonProvider: IPokemonProvider,
        private readonly translator: ITranslator,
    ) {}

    public async get(name: string): Promise<IPokemon> {
        return this.pokemonProvider.getPokemon(name);
    }

    public async getTranslated(name: string): Promise<IPokemon> {
        const pokemon = await this.get(name);

        const mode = this.getTranslationMode(pokemon);
        pokemon.description = await this.safeTranslate(pokemon.description, mode);

        return pokemon;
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