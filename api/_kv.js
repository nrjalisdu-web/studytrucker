// Upstash Redis / Vercel KV REST সহায়ক
const crypto = require("crypto");
function kvEnv() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ""), token } : null;
}
async function kv(cmd) {
  const env = kvEnv();
  if (!env) return null;
  const r = await fetch(env.url, {
    method: "POST",
    headers: { Authorization: "Bearer " + env.token, "Content-Type": "application/json" },
    body: JSON.stringify(cmd),
  });
  if (!r.ok) throw new Error("kv " + r.status);
  const j = await r.json();
  return j.result;
}
const get = async k => { const v = await kv(["GET", k]); return v ? JSON.parse(v) : null; };
const set = (k, v) => kv(["SET", k, JSON.stringify(v)]);
function hashPw(password, salt) {
  return crypto.createHash("sha256").update(salt + ":" + password).digest("hex");
}
function send(res, code, obj) { res.status(code).json(obj); }
function noKv(res) {
  send(res, 503, { error: "no-kv", message: "সার্ভারে ডেটাবেস (KV) এখনো যোগ করা হয়নি।" });
}
async function authUser(req) {
  const token = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!token) return null;
  return get("pf:session:" + token);
}
module.exports = { kv, get, set, hashPw, send, noKv, kvEnv, authUser, crypto };
