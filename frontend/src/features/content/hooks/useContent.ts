import { useEffect, useState } from "react";
import { contentApi } from "../services/contentApi";
import { Content } from "@/types/database";
import { ApiRequestError } from "@/services/apiClient";

export function useContent() {
  const [content, setContent] = useState<Content | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await contentApi.get();
        if (!cancelled) setContent(data);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof ApiRequestError ? err.message : "Failed to load content");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  return { content, loading, error };
}
