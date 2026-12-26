const { get, set, send, noKv, kvEnv, authUser } = require("./_kv");
module.exports = async (req, res) => {
  if (!kvEnv()) return noKv(res);
  try {
    const session = await authUser(req);
    if (!session) return send(res, 401, { message: "আগে লগইন করো।" });
    const key = "pf:progress:" + session.username;
    const data = (await get(key)) || { days: {} };
    if (req.method === "GET") return send(res, 200, data);
    if (req.method === "POST") {
      const { date, minutes } = req.body || {};
      const d = /^\d{4}-\d{2}-\d{2}$/.test(date || "") ? date : new Date().toISOString().slice(0, 10);
      const m = Math.max(0, Math.min(1440, Number(minutes) || 0));
      data.days[d] = Math.round(((data.days[d] || 0) + m) * 10) / 10;
      await set(key, data);
      return send(res, 200, data);
    }
    send(res, 405, { error: "method" });
  } catch (e) { send(res, 500, { message: "সার্ভারে সমস্যা হয়েছে।" }); }
};
