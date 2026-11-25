import { useState, useEffect, useCallback } from 'react';
import { ManagedProduct } from '../types';
import {
  listProducts,
  subscribeProductsChange,
  isProductNew,
} from '../services/api';

export function usePublishedProducts() {
  const [products, setProducts] = useState<ManagedProduct[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadProducts = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const res = await listProducts({
        status: 'published',
        sortBy: 'updatedAt',
        sortDir: 'desc',
        page: 1,
        pageSize: 200,
      });
      setProducts(res.items);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Không thể tải danh sách sản phẩm.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts(false);
    const unsubscribe = subscribeProductsChange(() => {
      loadProducts(true);
    });
    return unsubscribe;
  }, [loadProducts]);

  const newProducts = products.filter((p) => isProductNew(p));

  return {
    products,
    newProducts,
    loading,
    error,
    reload: () => loadProducts(false),
  };
}
