"use client";

import { useEffect, useState } from "react";
import { PageBanner } from "@/components/fragments/PageBanner";
import { Container } from "@/components/fragments/Container";
import { GalleryMasonry } from "@/components/organisms/GalleryMasonry";
import { Spinner } from "@/components/atoms/Spinner";
import { Text } from "@/components/atoms/Text";
import { galleryApi } from "@/features/content/services/contentApi";
import { GalleryItem } from "@/types/database";

export default function GalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    galleryApi
      .list()
      .then((data) => {
        if (!cancelled) setItems(data);
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <PageBanner
        title="Gallery"
        description="Photos of our dishes, events, and behind-the-scenes moments."
      />

      <Container className="py-12">
        {loading && (
          <div className="flex justify-center py-20">
            <Spinner size="lg" label="Loading gallery" />
          </div>
        )}

        {!loading && error && (
          <Text className="rounded-lg bg-red-50 px-4 py-3 text-red-700">{error}</Text>
        )}

        {!loading && !error && <GalleryMasonry items={items} />}
      </Container>
    </>
  );
}
