import "server-only";

/**
 * Meta (Facebook Login for Business → Instagram) helpers.
 * Calls are unversioned, so they use the API version set for the app in the Meta dashboard.
 */
export const META = {
  // ids are digits only: drop anything else (a stray letter from a keyboard layout breaks the login dialog)
  appId: (process.env.META_APP_ID || "").replace(/\D/g, "") || "920745017763565",
  configId: (process.env.META_CONFIG_ID || "").replace(/\D/g, "") || "2445567559534040",
  redirectUri: process.env.META_REDIRECT_URI || "https://www.medialux.site/api/instagram/callback",
  graph: `https://graph.facebook.com${process.env.META_GRAPH_VERSION ? `/${process.env.META_GRAPH_VERSION}` : ""}`,
};

export function metaConfigured() {
  return Boolean(process.env.META_APP_SECRET);
}

export class MetaError extends Error {
  code?: number;
  constructor(message: string, code?: number) {
    super(message);
    this.code = code;
  }
}

/** Plain-language Ukrainian message for a Graph API error. */
function explain(err: { message?: string; code?: number; error_subcode?: number; error_user_msg?: string }) {
  const code = err.code;
  if (code === 190) return "Доступ до Instagram закінчився або був відкликаний. Підключіть Instagram ще раз.";
  if (code === 10 || code === 200) return "Немає дозволу на публікацію. Підключіть Instagram ще раз і дайте всі дозволи.";
  if (code === 4 || code === 17 || code === 32 || code === 613) return "Instagram тимчасово обмежив кількість запитів. Спробуйте трохи пізніше.";
  if (code === 9004 || code === 36003) return "Instagram не зміг завантажити файл. Перевірте фото чи відео й спробуйте ще раз.";
  if (code === 9007) return "Медіа ще обробляється. Спробуйте за хвилину.";
  if (err.error_user_msg) return err.error_user_msg;
  return err.message || "Помилка Instagram";
}

export async function graph<T = Record<string, unknown>>(
  path: string,
  params: Record<string, string | number | undefined>,
  method: "GET" | "POST" | "DELETE" = "GET",
): Promise<T> {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined) qs.set(k, String(v));
  const url = `${META.graph}${path.startsWith("/") ? path : `/${path}`}`;
  const res = await fetch(method === "GET" || method === "DELETE" ? `${url}?${qs}` : url, {
    method,
    headers: method === "POST" ? { "Content-Type": "application/x-www-form-urlencoded" } : undefined,
    body: method === "POST" ? qs : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(30_000),
  });
  const json = (await res.json().catch(() => ({}))) as T & { error?: { message?: string; code?: number } };
  if (!res.ok || json.error) {
    const e = json.error || { message: `HTTP ${res.status}` };
    throw new MetaError(explain(e), e.code);
  }
  return json;
}

export function loginUrl(state: string) {
  const q = new URLSearchParams({
    client_id: META.appId,
    config_id: META.configId,
    redirect_uri: META.redirectUri,
    response_type: "code",
    override_default_response_type: "true",
    state,
  });
  return `https://www.facebook.com/dialog/oauth?${q}`;
}

type TokenResponse = { access_token: string; token_type?: string; expires_in?: number };

/** code → access token; then, if it is a short-lived user token, a long-lived one. */
export async function exchangeCode(code: string) {
  const secret = process.env.META_APP_SECRET!;
  const first = await graph<TokenResponse>("/oauth/access_token", {
    client_id: META.appId,
    client_secret: secret,
    redirect_uri: META.redirectUri,
    code,
  });
  let token = first.access_token;
  let expiresIn = first.expires_in;
  try {
    const long = await graph<TokenResponse>("/oauth/access_token", {
      grant_type: "fb_exchange_token",
      client_id: META.appId,
      client_secret: secret,
      fb_exchange_token: token,
    });
    token = long.access_token;
    expiresIn = long.expires_in;
  } catch {
    // system-user tokens are already long-lived and cannot be exchanged
  }
  return { token, expiresAt: expiresIn ? new Date(Date.now() + expiresIn * 1000).toISOString() : null };
}

export type IgAccount = {
  externalId: string;
  username: string | null;
  name: string | null;
  avatarUrl: string | null;
  pageId: string | null;
  /** page token (does not expire when derived from a long-lived user token) or the user token */
  token: string;
  isPageToken: boolean;
};

/** Instagram professional accounts the person granted, found through their Facebook Pages. */
export async function listInstagramAccounts(userToken: string): Promise<IgAccount[]> {
  const out: IgAccount[] = [];
  let after: string | undefined;
  for (let page = 0; page < 5; page++) {
    const res = await graph<{
      data: {
        id: string;
        name?: string;
        access_token?: string;
        instagram_business_account?: { id: string; username?: string; name?: string; profile_picture_url?: string };
      }[];
      paging?: { cursors?: { after?: string }; next?: string };
    }>("/me/accounts", {
      access_token: userToken,
      fields: "id,name,access_token,instagram_business_account{id,username,name,profile_picture_url}",
      limit: 100,
      after,
    });
    for (const p of res.data || []) {
      const ig = p.instagram_business_account;
      if (!ig) continue;
      out.push({
        externalId: ig.id,
        username: ig.username || null,
        name: ig.name || p.name || null,
        avatarUrl: ig.profile_picture_url || null,
        pageId: p.id,
        token: p.access_token || userToken,
        isPageToken: Boolean(p.access_token),
      });
    }
    if (!res.paging?.next || !res.paging.cursors?.after) break;
    after = res.paging.cursors.after;
  }
  return out;
}

type DebugToken = {
  data?: {
    is_valid?: boolean;
    type?: string;
    scopes?: string[];
    granular_scopes?: { scope: string; target_ids?: string[] }[];
  };
};

/** What the token was granted: Meta lists the exact Instagram / Page ids per permission. */
export async function inspectToken(token: string) {
  const res = await graph<DebugToken>("/debug_token", {
    input_token: token,
    access_token: `${META.appId}|${process.env.META_APP_SECRET}`,
  });
  return res.data || {};
}

/**
 * Finds the granted Instagram accounts. First through Facebook Pages (needs pages_show_list);
 * then, for Facebook Login for Business configurations that grant the Instagram account itself,
 * through the ids Meta attaches to the Instagram permissions of the token.
 */
export async function findInstagramAccounts(
  token: string,
): Promise<{ accounts: IgAccount[]; scopes: string[]; diagnostics: string }> {
  let accounts: IgAccount[] = [];
  try {
    accounts = await listInstagramAccounts(token);
  } catch {
    // no pages_show_list: fall through
  }
  let scopes: string[] = [];
  const notes: string[] = [];
  if (!accounts.length) {
    const info: NonNullable<DebugToken["data"]> = await inspectToken(token).catch(() => ({}));
    scopes = info.scopes || [];
    if (info.type) notes.push(`тип токена: ${info.type}`);
    const ids = new Set<string>();
    for (const g of info.granular_scopes || []) {
      if (g.scope.startsWith("instagram")) for (const id of g.target_ids || []) ids.add(id);
    }
    notes.push(`акаунтів у дозволах: ${ids.size}`);
    for (const id of ids) {
      try {
        const ig = await graph<{ id: string; username?: string; name?: string; profile_picture_url?: string }>(`/${id}`, {
          access_token: token,
          fields: "id,username,name,profile_picture_url",
        });
        accounts.push({
          externalId: ig.id,
          username: ig.username || null,
          name: ig.name || null,
          avatarUrl: ig.profile_picture_url || null,
          pageId: null,
          token,
          isPageToken: false,
        });
      } catch (e) {
        notes.push(`${id}: ${e instanceof Error ? e.message : "недоступний"}`);
      }
    }
  }
  return { accounts, scopes, diagnostics: notes.join("; ") };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function waitForContainer(id: string, token: string, maxMs: number) {
  const start = Date.now();
  while (Date.now() - start < maxMs) {
    const s = await graph<{ status_code?: string; status?: string }>(`/${id}`, {
      access_token: token,
      fields: "status_code,status",
    });
    if (s.status_code === "FINISHED" || s.status_code === "PUBLISHED") return;
    if (s.status_code === "ERROR" || s.status_code === "EXPIRED") {
      throw new MetaError(`Instagram не зміг обробити медіа${s.status ? `: ${s.status}` : ""}.`);
    }
    await sleep(3000);
  }
  throw new MetaError("Instagram ще обробляє відео. Спробуйте опублікувати ще раз за кілька хвилин.");
}

export type PublishKind = "image" | "story" | "reel";

/** Creates the media container, waits until Instagram has processed it, publishes it. */
export async function publishToInstagram(opts: {
  igId: string;
  token: string;
  kind: PublishKind;
  mediaUrl: string;
  caption?: string;
}) {
  const { igId, token, kind, mediaUrl } = opts;
  const caption = opts.caption?.slice(0, 2200);
  const params: Record<string, string | undefined> = { access_token: token };
  if (kind === "image") Object.assign(params, { image_url: mediaUrl, caption });
  if (kind === "story") Object.assign(params, { image_url: mediaUrl, media_type: "STORIES" });
  if (kind === "reel") Object.assign(params, { video_url: mediaUrl, media_type: "REELS", caption, share_to_feed: "true" });

  const container = await graph<{ id: string }>(`/${igId}/media`, params, "POST");
  await waitForContainer(container.id, token, kind === "reel" ? 240_000 : 60_000);
  const published = await graph<{ id: string }>(`/${igId}/media_publish`, { access_token: token, creation_id: container.id }, "POST");
  let permalink: string | null = null;
  try {
    const m = await graph<{ permalink?: string }>(`/${published.id}`, { access_token: token, fields: "permalink" });
    permalink = m.permalink || null;
  } catch {}
  return { mediaId: published.id, permalink };
}
