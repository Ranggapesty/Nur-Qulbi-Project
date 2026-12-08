"use client";

import { FormEvent, useEffect, useState } from "react";
import { FormField, FormTextareaField } from "@/components/molecules/FormField";
import { Button } from "@/components/atoms/Button";
import { Text } from "@/components/atoms/Text";
import { Spinner } from "@/components/atoms/Spinner";
import { contentApi } from "@/features/content/services/contentApi";
import { Content } from "@/types/database";
import { ApiRequestError } from "@/services/apiClient";

type FormState = Pick<
  Content,
  | "businessName"
  | "tagline"
  | "aboutText"
  | "address"
  | "operatingHours"
  | "whatsappNumber"
  | "mapsUrl"
  | "instagramUrl"
  | "tiktokUrl"
  | "linktreeUrl"
>;

const empty: FormState = {
  businessName: "",
  tagline: "",
  aboutText: "",
  address: "",
  operatingHours: "",
  whatsappNumber: "",
  mapsUrl: "",
  instagramUrl: "",
  tiktokUrl: "",
  linktreeUrl: "",
};

export default function DashboardContentPage() {
  const [form, setForm] = useState<FormState>(empty);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    contentApi
      .get()
      .then((data) => {
        setForm({
          businessName: data.businessName ?? "",
          tagline: data.tagline ?? "",
          aboutText: data.aboutText ?? "",
          address: data.address ?? "",
          operatingHours: data.operatingHours ?? "",
          whatsappNumber: data.whatsappNumber ?? "",
          mapsUrl: data.mapsUrl ?? "",
          instagramUrl: data.instagramUrl ?? "",
          tiktokUrl: data.tiktokUrl ?? "",
          linktreeUrl: data.linktreeUrl ?? "",
        });
      })
      .catch((err: Error) => setMessage({ type: "error", text: err.message }))
      .finally(() => setLoading(false));
  }, []);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      await contentApi.update(form);
      setMessage({ type: "success", text: "Content saved successfully." });
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof ApiRequestError ? err.message : "Failed to save content",
      });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" label="Loading content" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Text variant="h3">Website content</Text>
        <Text variant="small" className="mt-1">
          Update business profile, contact details, and social links shown on the website.
        </Text>
      </div>

      {message && (
        <p
          role="alert"
          className={
            message.type === "success"
              ? "rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
              : "rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
          }
        >
          {message.text}
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-6 card-3d-stone rounded-xl bg-warmstone p-6"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            label="Business name"
            name="businessName"
            value={form.businessName}
            onChange={(e) => update("businessName", e.target.value)}
            required
          />
          <FormField
            label="Tagline"
            name="tagline"
            value={form.tagline ?? ""}
            onChange={(e) => update("tagline", e.target.value)}
            placeholder="Serving delicious food since 1994"
          />
        </div>

        <FormTextareaField
          label="About text"
          name="aboutText"
          rows={5}
          value={form.aboutText ?? ""}
          onChange={(e) => update("aboutText", e.target.value)}
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            label="Address"
            name="address"
            value={form.address ?? ""}
            onChange={(e) => update("address", e.target.value)}
          />
          <FormField
            label="Operating hours"
            name="operatingHours"
            value={form.operatingHours ?? ""}
            onChange={(e) => update("operatingHours", e.target.value)}
            placeholder="Mon–Sat, 08:00–17:00"
          />
        </div>

        <div className="border-t border-outline-variant/40 pt-5">
          <Text variant="h4" className="mb-4">
            Contact & social links
          </Text>
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              label="WhatsApp number"
              name="whatsappNumber"
              value={form.whatsappNumber ?? ""}
              onChange={(e) => update("whatsappNumber", e.target.value)}
              placeholder="Contoh: 628xxxxxxxxxx"
              hint="Country code format without +"
            />
            <FormField
              label="Google Maps URL"
              name="mapsUrl"
              value={form.mapsUrl ?? ""}
              onChange={(e) => update("mapsUrl", e.target.value)}
              placeholder="https://maps.google.com/..."
            />
            <FormField
              label="Instagram URL"
              name="instagramUrl"
              value={form.instagramUrl ?? ""}
              onChange={(e) => update("instagramUrl", e.target.value)}
              placeholder="https://instagram.com/..."
            />
            <FormField
              label="TikTok URL"
              name="tiktokUrl"
              value={form.tiktokUrl ?? ""}
              onChange={(e) => update("tiktokUrl", e.target.value)}
              placeholder="https://tiktok.com/..."
            />
            <FormField
              label="Linktree URL"
              name="linktreeUrl"
              value={form.linktreeUrl ?? ""}
              onChange={(e) => update("linktreeUrl", e.target.value)}
              placeholder="https://linktr.ee/..."
            />
          </div>
        </div>

        <div className="flex gap-3 border-t border-outline-variant/40 pt-5">
          <Button type="submit" loading={saving}>
            Save content
          </Button>
        </div>
      </form>
    </div>
  );
}
