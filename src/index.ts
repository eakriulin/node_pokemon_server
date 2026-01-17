import { PokemonService } from './services/pokemon/PokemonService';
import { PokeAPIClientFactory } from './services/apis/pokeapi/PokeAPIClient';
import { PokeAPIService } from './services/apis/pokeapi/PokeAPIService';
import { FunTranslationsService } from './services/apis/funtranslations/FunTranslationsService';
import { FunTranslationsClientFactory } from './services/apis/funtranslations/FunTranslationsClients';
import { CacheService } from './services/cache/CacheService';
import { log } from './shared/log';
import { createApp } from './app';

if (require.main === module) {
    const pokeAPIService = new PokeAPIService(PokeAPIClientFactory());
    const funTranslationsService = new FunTranslationsService(FunTranslationsClientFactory());
    const cacheService = new CacheService();

    const pokemonService = new PokemonService(pokeAPIService, funTranslationsService, cacheService);

    const app = createApp(pokemonService);

    const PORT = process.env.PORT || 3000;

    app.listen(PORT, () => {
        log.info({ msg: `Server is running on port ${PORT}` });
    });
}