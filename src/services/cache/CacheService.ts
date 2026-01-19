import { ICacheService, ICacheEntry } from './types';
import { log } from '../../shared/log';

// note: For simplicity, cache eviction strategy is not implemented
// (e.g., removing expired entries, making sure memory limit is not exceeded, etc.)
export class CacheService implements ICacheService {
    private readonly cache: Record<string, ICacheEntry<unknown>>;
    private readonly promises: Record<string, Promise<unknown>>;

    constructor() {
        this.cache = {};
        this.promises = {};
    }

    public async get<T>(key: string, supplier: () => Promise<T>, ttl?: number): Promise<T>;
    public async get<T>(key: string): Promise<T | null>;
    public async get<T>(key: string, supplier?: () => Promise<T>, ttl?: number): Promise<T | null> {
        const entry = this.cache[key] as ICacheEntry<T> | undefined;

        if (entry) {
            if (entry.ttl === undefined || Date.now() < entry.timestamp + entry.ttl) {
                log.debug({ msg: 'Cache hit', key });

                return entry.value;
            }

            delete this.cache[key];
        }

        log.debug({ msg: 'Cache miss', key });

        if (supplier) {
            if (key in this.promises) {
                return this.promises[key] as Promise<T>;
            }

            const promise = (async () => {
                try {
                    const value = await supplier();
                    this.set(key, value, ttl);
                    return value;
                } finally {
                    delete this.promises[key];
                }
            })();

            this.promises[key] = promise;
            return promise;
        }

        return null;
    }

    public set<T>(key: string, value: T, ttl?: number): void {
        this.cache[key] = {
            value,
            timestamp: Date.now(),
            ttl,
        };
    }

    public getCacheSize(): number {
        return Object.keys(this.cache).length;
    }

    public getPromiseCount(): number {
        return Object.keys(this.promises).length;
    }
}