export interface IPokemon {
    name: string;
    description: string;
    habitat: string;
    isLegendary: boolean;
}

export interface IPokemonProvider {
    getPokemon(name: string): Promise<IPokemon>;
}

export type TranslationMode = 'yoda' | 'shakespeare';

export interface ITranslator {
    translate(text: string, mode: TranslationMode): Promise<string>;
}