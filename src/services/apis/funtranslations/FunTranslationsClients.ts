import axios, { AxiosInstance } from 'axios';
import { log } from '../../../shared/log';

export function FunTranslationsClientFactory(): AxiosInstance {
    const client = axios.create({
        baseURL: 'https://api.funtranslations.com',
        timeout: 5000, // 5 seconds
    });

    client.interceptors.request.use((req) => {
        log.debug({
            msg: 'FunTranslations request',
            requestMethod: req.method,
            requestUrl: req.url,
        });

        return req;
    });

    client.interceptors.response.use(
        (res) => {
            log.debug({
                msg: 'FunTranslations response',
                requestMethod: res.config.method,
                requestUrl: res.config.url,
                responseStatus: res.status,
            });

            return res;
        },
        (err) => {
            log.warn({
                msg: 'FunTranslations error',
                requestMethod: err.config?.method,
                requestUrl: err.config?.url,
                responseStatus: err.response?.status,
            });

            return Promise.reject(err);
        },
    );

    return client;
}