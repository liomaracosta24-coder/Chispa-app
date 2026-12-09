// Supabase Edge Function: delete-user
// Deploy with: supabase functions deploy delete-user
// Set SUPABASE_SERVICE_ROLE_KEY as a function secret. Never put it in the app.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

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

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!serviceRoleKey) {
    return new Response(JSON.stringify({ error: "Server is not configured" }), {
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
    console.error("delete-user failed", error);
    return new Response(JSON.stringify({ error: "Could not fully delete account data. Contact support." }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});