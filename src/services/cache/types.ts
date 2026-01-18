export interface ICacheEntry<T> {
    value: T;
    timestamp: number;
    ttl?: number;
}

export interface ICacheService {
    get<T>(key: string, supplier: () => Promise<T>, ttl?: number): Promise<T>;
    get<T>(key: string): Promise<T | null>;
    set<T>(key: string, value: T, ttl?: number): void
}