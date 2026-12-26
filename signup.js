const { get, set, hashPw, send, noKv, kvEnv, crypto } = require("./_kv");
module.exports = async (req, res) => {
  if (req.method !== "POST") return send(res, 405, { error: "method" });
  if (!kvEnv()) return noKv(res);
  try {
    const { username, password, name, goal } = req.body || {};
    const u = String(username || "").trim().toLowerCase();
    if (!/^[a-z0-9_.-]{3,30}$/.test(u)) return send(res, 400, { message: "ইউজারনেম ৩-৩০ অক্ষর, ইংরেজি অক্ষর/সংখ্যা হতে হবে।" });
    if (!password || String(password).length < 4) return send(res, 400, { message: "পাসওয়ার্ড কমপক্ষে ৪ অক্ষর হতে হবে।" });
    if (await get("pf:user:" + u)) return send(res, 409, { message: "এই ইউজারনেম আগেই নেওয়া হয়েছে।" });
    const salt = crypto.randomBytes(16).toString("hex");
    const user = { username: u, name: String(name || u).slice(0, 60), goal: String(goal || "").slice(0, 120),
      salt, hash: hashPw(String(password), salt), createdAt: new Date().toISOString() };
    await set("pf:user:" + u, user);
    const token = crypto.randomBytes(32).toString("hex");
    await set("pf:session:" + token, { username: u });
    send(res, 200, { token, username: u, name: user.name, goal: user.goal });
  } catch (e) { send(res, 500, { message: "সার্ভারে সমস্যা হয়েছে।" }); }
};
