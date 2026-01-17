export interface IPokemon {
    name: string;
    description: string;
    habitat: string;
    isLegendary: boolean;
}

export interface IPokemonProvider {
    getPokemon(name: string): Promise<IPokemon>;
}