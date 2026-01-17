export interface IPokemon {
    name: string;
    description: string;
    habitat: string;
    isLegendary: boolean;
}

export interface IPokemonService {
    get(name: string): Promise<IPokemon>;
    getTranslated(name: string): Promise<IPokemon>;
}