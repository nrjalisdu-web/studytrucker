const { get, set, send, noKv, kvEnv, authUser } = require("./_kv");
module.exports = async (req, res) => {
  if (!kvEnv()) return noKv(res);
  try {
    const session = await authUser(req);
    if (!session) return send(res, 401, { message: "আগে লগইন করো।" });
    const user = await get("pf:user:" + session.username);
    if (!user) return send(res, 404, { message: "অ্যাকাউন্ট পাওয়া যায়নি।" });
    if (req.method === "POST") {
      const { name, goal } = req.body || {};
      if (name) user.name = String(name).slice(0, 60);
      if (goal !== undefined) user.goal = String(goal).slice(0, 120);
      await set("pf:user:" + session.username, user);
    }
    const progress = (await get("pf:progress:" + session.username)) || { days: {} };
    send(res, 200, { username: user.username, name: user.name, goal: user.goal || "",
      createdAt: user.createdAt, days: progress.days });
  } catch (e) { send(res, 500, { message: "সার্ভারে সমস্যা হয়েছে।" }); }
};
