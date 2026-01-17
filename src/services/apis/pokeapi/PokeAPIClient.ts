import axios, { AxiosInstance } from 'axios';

export function PokeAPIClientFactory(): AxiosInstance {
    const client = axios.create({
        baseURL: 'https://pokeapi.co/api/v2',
        timeout: 5000, // 5 seconds
    });

    client.interceptors.request.use((req) => {
        console.log({
            msg: `PokeAPI request ${req.method} ${req.url}`,
            requestMethod: req.method,
            requestUrl: req.url,
        });

        return req;
    });

    client.interceptors.response.use(
        (res) => {
            console.log({
                msg: 'PokeAPI response',
                requestMethod: res.config.method,
                requestUrl: res.config.url,
                responseStatus: res.status,
            });

            return res;
        },
        (err) => {
            console.log({
                msg: 'PokeAPI error',
                requestMethod: err.config?.method,
                requestUrl: err.config?.url,
                responseStatus: err.response?.status,
            });

            return Promise.reject(err);
        },
    );

    return client;
}