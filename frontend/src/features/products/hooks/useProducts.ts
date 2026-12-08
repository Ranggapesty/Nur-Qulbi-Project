import { useCallback, useEffect, useState } from "react";
import { productsApi } from "../services/productsApi";
import { Product } from "@/types/database";
import { ApiRequestError } from "@/services/apiClient";

interface UseProductsOptions {
  category?: string;
  search?: string;
  enabled?: boolean;
}

export function useProducts({ category, search, enabled = true }: UseProductsOptions = {}) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    setError(null);
    try {
      const data = await productsApi.list({
        category: category || undefined,
        search: search || undefined,
      });
      setProducts(data);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Failed to load products");
    } finally {
      setLoading(false);
    }
  }, [category, search, enabled]);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  return { products, loading, error, refetch: fetchProducts };
}
