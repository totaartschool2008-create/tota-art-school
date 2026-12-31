import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const allowedRoles = new Set([
  "manager", "teacher", "staff", "president", "vice_president", "secretary",
  "joint_secretary", "account_manager", "social_media_handling", "promotion",
  "executive_member_1", "executive_member_2", "executive_member_3",
]);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
    status, headers: { ...cors, "Content-Type": "application/json" },
  });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const url = Deno.env.get("SUPABASE_URL")!;
  const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const authHeader = req.headers.get("Authorization");
  if (!authHeader) return json({ error: "Authentication required" }, 401);

  const callerClient = createClient(url, anon, { global: { headers: { Authorization: authHeader } } });
  const { data: callerData, error: callerError } = await callerClient.auth.getUser();
  if (callerError || !callerData.user) return json({ error: "Invalid session" }, 401);

  const admin = createClient(url, service);
  const { data: callerRoles, error: roleError } = await admin.from("user_roles")
    .select("role,active").eq("user_id", callerData.user.id).eq("active", true);
  if (roleError) return json({ error: roleError.message }, 500);
  if (!(callerRoles || []).some((r) => ["admin", "super_admin"].includes(r.role))) {
    return json({ error: "Only Admin or Super Admin can manage staff accounts" }, 403);
  }

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "Invalid JSON" }, 400); }
  const action = String(body.action || "");
  const role = String(body.role || "");
  const full_name = String(body.full_name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");

  if (action !== "create") return json({ error: "Supported action is create. Account updates/deactivation require a separately reviewed admin workflow." }, 400);
  if (!allowedRoles.has(role)) return json({ error: "Invalid Management designation" }, 400);
  if (!full_name || !email || password.length < 12) return json({ error: "Name, valid email and a temporary password of at least 12 characters are required" }, 400);

  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email, password, email_confirm: true,
    user_metadata: { full_name, management_role: role, force_password_change: true },
  });
  if (createError || !created.user) return json({ error: createError?.message || "Could not create Auth user" }, 400);

  const { error: insertError } = await admin.from("user_roles").insert({
    user_id: created.user.id, role, full_name, active: true, force_password_change: true,
  });
  if (insertError) {
    await admin.auth.admin.deleteUser(created.user.id);
    return json({ error: "Role record could not be created: " + insertError.message }, 500);
  }
  await admin.from("audit_logs").insert({
    actor: callerData.user.id, action: "management_user_created", target_type: "user",
    target_id: created.user.id, detail: { role, email },
  });
  return json({ success: true, user_id: created.user.id, role, email });
});
