interface INamedAPIResource {
    name?: string;
    url?: string;
}

interface FlavorTextEntry {
    flavor_text?: string;
    language?: INamedAPIResource;
}

export interface IGetPokemonSpeciesResponse {
    name?: string;
    flavor_text_entries?: FlavorTextEntry[] | null;
    habitat?: INamedAPIResource | null;
    is_legendary?: boolean;
}
