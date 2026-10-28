import { cacheLife, cacheTag } from "next/cache";
import { serverApi } from "@/lib/api/client";

/** Contact details set by owners in Admin → Settings; refreshed when they change (tag "settings"). */
export async function getContact(): Promise<{ whatsappNumber?: string }> {
  "use cache";
  cacheLife("hours");
  cacheTag("settings");
  const { data } = await serverApi.GET("/contact");
  return data ?? {};
}

/** wa.me wants the number in international format without "+" or separators. */
export function whatsappHref(e164: string): string {
  return `https://wa.me/${e164.replace(/\D/g, "")}`;
}
