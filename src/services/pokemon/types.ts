import { IPokemon } from '../../shared/types';

export interface IPokemonService {
    get(name: string): Promise<IPokemon>;
    getTranslated(name: string): Promise<IPokemon>;
}