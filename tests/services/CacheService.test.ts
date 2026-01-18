import { CacheService } from '../../src/services/cache/CacheService';

describe('CacheService', () => {
    let cacheService: CacheService;

    beforeEach(() => {
        cacheService = new CacheService();
    });

    describe('get', () => {
        describe('without supplier', () => {
            it('should return value from cache when value is in cache and ttl is not expired', async () => {
                const key = 'test-key';
                const cachedValue = 'cached-value';
                const ttl = 5000; // 5 seconds

                expect(cacheService.getCacheSize()).toBe(0);
                
                cacheService.set(key, cachedValue, ttl);
                expect(cacheService.getCacheSize()).toBe(1);

                const result = await cacheService.get(key);

                expect(result).toBe(cachedValue);
                expect(cacheService.getCacheSize()).toBe(1);
            });

            it('should return null when value is in cache but ttl is expired', async () => {
                const key = 'test-key';
                const cachedValue = 'cached-value';
                const ttl = 100; // 100ms

                cacheService.set(key, cachedValue, ttl);
                expect(cacheService.getCacheSize()).toBe(1);

                await new Promise(resolve => setTimeout(resolve, 150));

                const result = await cacheService.get(key);

                expect(result).toBeNull();
                expect(cacheService.getCacheSize()).toBe(0); // Expired entry should be removed
            });

            it('should return null when value is not in cache', async () => {
                const key = 'non-existent-key';
        
                const result = await cacheService.get(key);

                expect(result).toBeNull();
            });

            it('should return value from cache when no ttl is set (never expires)', async () => {
                const key = 'permanent-key';
                const cachedValue = 'permanent-value';

                cacheService.set(key, cachedValue); // No TTL

                const result = await cacheService.get(key);

                expect(result).toBe(cachedValue);
            });

            it('should work with different data types (objects, numbers, booleans)', async () => {
                // Test object
                const objectKey = 'object-key';
                const objectValue = { name: 'test', count: 42 };
                cacheService.set(objectKey, objectValue);
                const objectResult = await cacheService.get(objectKey);
                expect(objectResult).toEqual(objectValue);

                // Test number
                const numberKey = 'number-key';
                const numberValue = 123.45;
                cacheService.set(numberKey, numberValue);
                const numberResult = await cacheService.get(numberKey);
                expect(numberResult).toBe(numberValue);

                // Test boolean
                const booleanKey = 'boolean-key';
                const booleanValue = true;
                cacheService.set(booleanKey, booleanValue);
                const booleanResult = await cacheService.get(booleanKey);
                expect(booleanResult).toBe(booleanValue);

                // Test null value
                const nullKey = 'null-key';
                const nullValue = null;
                cacheService.set(nullKey, nullValue);
                const nullResult = await cacheService.get(nullKey);
                expect(nullResult).toBe(nullValue);
            });
        });

        describe('with supplier', () => {
            it('should return value from cache and not call supplier when value is cached and not expired', async () => {
                const key = 'test-key';
                const cachedValue = 'cached-value';
                const supplierValue = 'supplier-value';
                const supplier = jest.fn().mockResolvedValue(supplierValue);
                const ttl = 5000;

                cacheService.set(key, cachedValue, ttl);

                const result = await cacheService.get(key, supplier);

                expect(result).toBe(cachedValue);
                expect(supplier).not.toHaveBeenCalled();
            });

            it('should call supplier and cache result when value is not in cache', async () => {
                const key = 'test-key';
                const supplierValue = 'supplier-value';
                const supplier = jest.fn().mockResolvedValue(supplierValue);
                const ttl = 1000;

                expect(cacheService.getCacheSize()).toBe(0);
                expect(cacheService.getPromiseCount()).toBe(0);

                const result = await cacheService.get(key, supplier, ttl);

                expect(result).toBe(supplierValue);
                expect(supplier).toHaveBeenCalledTimes(1);
                expect(cacheService.getCacheSize()).toBe(1);
                expect(cacheService.getPromiseCount()).toBe(0);

                const cachedResult = await cacheService.get(key);
                expect(cachedResult).toBe(supplierValue);
            });

            it('should call supplier and cache result when value is expired', async () => {
                const key = 'test-key';
                const cachedValue = 'old-cached-value';
                const supplierValue = 'new-supplier-value';
                const supplier = jest.fn().mockResolvedValue(supplierValue);
                const ttl = 1000;
                const startTime = 1000000;

                const mockDateNow = jest.spyOn(Date, 'now');
                mockDateNow.mockReturnValue(startTime);

                cacheService.set(key, cachedValue, ttl);
                expect(cacheService.getCacheSize()).toBe(1);

                mockDateNow.mockReturnValue(startTime + ttl + 1);

                const result = await cacheService.get(key, supplier, ttl);

                expect(result).toBe(supplierValue);
                expect(supplier).toHaveBeenCalledTimes(1);
                expect(cacheService.getCacheSize()).toBe(1); // New value cached

                const cachedResult = await cacheService.get(key);
                expect(cachedResult).toBe(supplierValue);

                // Cleanup
                mockDateNow.mockRestore();
            });

            it('should cache supplier result without ttl when no ttl is specified', async () => {
                const key = 'test-key';
                const supplierValue = 'supplier-value';
                const supplier = jest.fn().mockResolvedValue(supplierValue);

                expect(cacheService.getCacheSize()).toBe(0);

                const result = await cacheService.get(key, supplier); // No TTL

                expect(result).toBe(supplierValue);
                expect(supplier).toHaveBeenCalledTimes(1);
                expect(cacheService.getCacheSize()).toBe(1);

                const cachedResult = await cacheService.get(key);
                expect(cachedResult).toBe(supplierValue);
            });

            it('should handle concurrent calls to same key with supplier (promise deduplication)', async () => {
                const key = 'test-key';
                const supplierValue = 'supplier-value';
                let supplierCallCount = 0;
                const supplier = jest.fn().mockImplementation(() => {
                    supplierCallCount++;
                    return new Promise(resolve => {
                        setTimeout(() => resolve(supplierValue), 10);
                    });
                });

                expect(cacheService.getCacheSize()).toBe(0);
                expect(cacheService.getPromiseCount()).toBe(0);

                // Start multiple concurrent calls
                const promises = [
                    cacheService.get(key, supplier),
                    cacheService.get(key, supplier),
                    cacheService.get(key, supplier)
                ];

                // During execution, there should be exactly 1 promise tracked
                expect(cacheService.getPromiseCount()).toBe(1);

                const results = await Promise.all(promises);

                expect(results).toEqual([supplierValue, supplierValue, supplierValue]);
                expect(supplier).toHaveBeenCalledTimes(1); // Should only be called once due to deduplication
                expect(supplierCallCount).toBe(1);
                expect(cacheService.getCacheSize()).toBe(1);
                expect(cacheService.getPromiseCount()).toBe(0); // Promise cleaned up after resolution
            });

            it('should handle supplier that throws an error', async () => {
                const key = 'test-key';
                const error = new Error('Supplier failed');
                const supplier = jest.fn().mockRejectedValue(error);

                await expect(cacheService.get(key, supplier)).rejects.toThrow('Supplier failed');
                expect(supplier).toHaveBeenCalledTimes(1);
                expect(cacheService.getPromiseCount()).toBe(0); // Promise should be cleaned up

                const cachedResult = await cacheService.get(key);
                expect(cachedResult).toBeNull();
            });
        });        
    });
});
