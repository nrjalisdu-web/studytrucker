const { get, set, hashPw, send, noKv, kvEnv, crypto } = require("./_kv");
module.exports = async (req, res) => {
  if (req.method !== "POST") return send(res, 405, { error: "method" });
  if (!kvEnv()) return noKv(res);
  try {
    const { username, password } = req.body || {};
    const u = String(username || "").trim().toLowerCase();
    const user = await get("pf:user:" + u);
    if (!user || user.hash !== hashPw(String(password || ""), user.salt))
      return send(res, 401, { message: "ইউজারনেম বা পাসওয়ার্ড ভুল।" });
    const token = crypto.randomBytes(32).toString("hex");
    await set("pf:session:" + token, { username: u });
    send(res, 200, { token, username: u, name: user.name, goal: user.goal || "" });
  } catch (e) { send(res, 500, { message: "সার্ভারে সমস্যা হয়েছে।" }); }
};
