// Supabase Edge Function: delete-user
// Supports both legacy ANON/SERVICE_ROLE keys and the newer
// PUBLISHABLE_KEYS/SECRET_KEYS environment variables.
// Never place a secret/service-role key in the mobile app.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function readSupabaseKey(legacyName: string, modernName: string): string | null {
  // Prefer the current named API keys; Supabase injects them as a JSON dictionary.
  const modern = Deno.env.get(modernName);
  if (modern) {
    try {
      const parsed = JSON.parse(modern);
      const defaultKey = parsed?.default;
      if (typeof defaultKey === "string" && defaultKey.length > 0) return defaultKey;
    } catch (error) {
      console.error(`Could not parse ${modernName} environment variable.`, error);
    }
  }

  // Keep a fallback for local/older environments during migration.
  const legacy = Deno.env.get(legacyName);
  return legacy || null;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const authorization = req.headers.get("Authorization");
  if (!authorization) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = readSupabaseKey("SUPABASE_ANON_KEY", "SUPABASE_PUBLISHABLE_KEYS");
  const serviceRoleKey = readSupabaseKey("SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_SECRET_KEYS");

  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    console.error("delete-user configuration missing", {
      hasUrl: Boolean(supabaseUrl),
      hasUserKey: Boolean(anonKey),
      hasAdminKey: Boolean(serviceRoleKey),
    });
    return new Response(JSON.stringify({ error: "Server configuration is incomplete. Check Supabase Edge Function environment keys." }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  try {
    const { data: { user }, error: userError } = await userClient.auth.getUser();
    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Invalid session" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: posts, error: postsError } = await admin
      .from("posts").select("id,image_path").eq("user_id", user.id);
    if (postsError) throw postsError;

    const postIds = (posts || []).map((post) => post.id);
    const imagePaths = (posts || [])
      .map((post) => post.image_path)
      .filter((path): path is string => typeof path === "string" && path.length > 0 && !path.startsWith("http"));

    if (imagePaths.length) {
      const { error: storageError } = await admin.storage.from("community").remove(imagePaths);
      if (storageError) throw storageError;
    }

    const { error: ownRatingsError } = await admin.from("ratings").delete().eq("user_id", user.id);
    if (ownRatingsError) throw ownRatingsError;

    if (postIds.length) {
      const { error: postRatingsError } = await admin.from("ratings").delete().in("post_id", postIds);
      if (postRatingsError) throw postRatingsError;
    }

    const { error: deletePostsError } = await admin.from("posts").delete().eq("user_id", user.id);
    if (deletePostsError) throw deletePostsError;

    const { error: deleteUserError } = await admin.auth.admin.deleteUser(user.id);
    if (deleteUserError) throw deleteUserError;

    return new Response(JSON.stringify({ success: true }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    console.error("delete-user failed", { detail, error });
    return new Response(JSON.stringify({
      error: "No se pudo completar la eliminación.",
      detail,
    }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
