import { IPokemon, IPokemonService } from "./types";

export class PokemonService implements IPokemonService {
    constructor() {}

    public async get(name: string): Promise<IPokemon> {
        return {name, description: 'tbd', habitat: 'tbd', isLegendary: true};
    }

    public async getTranslated(name: string): Promise<IPokemon> {
        return {name, description: 'tbd', habitat: 'tbd', isLegendary: true}
    }
}