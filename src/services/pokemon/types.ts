import { IPokemon } from '../../shared/types';

export interface IPokemonService {
    getPokemon(name: string): Promise<IPokemon>;
    getTranslatedPokemon(name: string): Promise<IPokemon>;
}