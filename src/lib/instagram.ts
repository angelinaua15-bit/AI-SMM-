import "server-only";
import { createServiceClient } from "@/lib/supabase/server";
import type { IgAccount } from "@/lib/meta";
import { open, seal } from "@/lib/secret-box";

export type ConnectedInstagram = { username: string | null; name: string | null; avatar_url: string | null; external_id: string };

/** Stores (or replaces) the Instagram account of a business; the token is encrypted. Server only. */
export async function saveAccount(userId: string, businessId: string, acc: IgAccount, expiresAt: string | null) {
  const admin = createServiceClient();
  const { error } = await admin.from("social_accounts").upsert(
    {
      user_id: userId,
      business_id: businessId,
      provider: "instagram",
      external_id: acc.externalId,
      username: acc.username,
      name: acc.name,
      avatar_url: acc.avatarUrl,
      page_id: acc.pageId,
      access_token: seal(acc.token),
      // page tokens from a long-lived user token do not expire
      token_expires_at: acc.isPageToken ? null : expiresAt,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "business_id,provider" },
  );
  if (error) throw new Error(error.message);
}

/** The Instagram account of a business with its decrypted token, for publishing. Server only. */
export async function instagramFor(businessId: string, userId: string) {
  const admin = createServiceClient();
  const { data } = await admin
    .from("social_accounts")
    .select("external_id, username, access_token, token_expires_at")
    .eq("business_id", businessId)
    .eq("user_id", userId)
    .eq("provider", "instagram")
    .maybeSingle();
  if (!data) return null;
  return { igId: data.external_id as string, username: data.username as string | null, token: open(data.access_token as string), expiresAt: data.token_expires_at as string | null };
}
