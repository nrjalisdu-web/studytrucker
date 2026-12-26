/* পড়ার ফোকাস v2 — পোমোডোরো (২৫/৫) + শিক্ষক-উক্তি
   বিদ্যমান টাইমারের পাশাপাশি আলাদা প্যানেল; আজকের হিসাব localStorage-এ থাকে। */
(function () {
  "use strict";
  var bn = function (n) { return String(n).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }); };
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- শিক্ষক/শিক্ষা বিষয়ে অনুপ্রেরণামূলক উক্তি (নিজের ভাষায়) ---------- */
  var teacherQuotes = [
    "একজন শিক্ষক শুধু বই পড়ান না, তিনি একটা প্রজন্মের ভবিষ্যৎ গড়েন।",
    "আজকের পড়া মানেই আগামী দিনের ক্লাসরুমে আত্মবিশ্বাস।",
    "শিকড় মাটিতে, চোখ আকাশে — শিক্ষকের পথ এমনই।",
    "একটা শিশুর চোখে আলো জ্বালানোই সবচেয়ে বড় সাফল্য।",
    "ধৈর্য আর নিয়মিত পড়াই স্বপ্নকে সত্যি করে।",
    "যে নিজে শেখে প্রতিদিন, সে-ই অন্যকে শেখাতে পারে।",
    "গ্রামের ছেলেও পারে — প্রমাণটা তোমার হাতেই।",
    "বইয়ের পাতায় লুকিয়ে থাকে আগামীর বাংলাদেশ।",
    "কষ্টের পড়া একদিন গর্বের গল্প হয়ে যায়।",
    "শিক্ষক হওয়া পেশা নয়, এটা একটা আমানত।"
  ];
  var tqEl = $("teacherQuoteText");
  if (tqEl) {
    var qi = Math.floor(Math.random() * teacherQuotes.length);
    var showQuote = function () {
      tqEl.classList.remove("tq-text");
      void tqEl.offsetWidth;
      tqEl.textContent = "“" + teacherQuotes[qi % teacherQuotes.length] + "”";
      tqEl.classList.add("tq-text");
      qi++;
    };
    showQuote();
    setInterval(showQuote, 20000);
  }

  /* ---------- পোমোডোরো ---------- */
  var panel = $("pomoPanel");
  if (!panel) return;
  var CIRC = 565.5;
  var state = {
    mode: "focus",            // focus | break
    focusMin: 25, breakMin: 5,
    total: 25 * 60, left: 25 * 60,
    running: false, timerId: null, endAt: 0,
    cycle: 0                  // এই রাউন্ডে শেষ করা ফোকাস সেশন (৪টায় লম্বা বিরতি)
  };

  function todayKey() {
    var d = new Date();
    return "pf-pomo-" + d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }
  function loadStats() {
    try { return JSON.parse(localStorage.getItem(todayKey())) || { sessions: 0, focusSec: 0 }; }
    catch (e) { return { sessions: 0, focusSec: 0 }; }
  }
  function saveStats(s) {
    try { localStorage.setItem(todayKey(), JSON.stringify(s)); } catch (e) {}
  }
  var stats = loadStats();

  function fmt(sec) {
    sec = Math.max(0, Math.ceil(sec));
    var m = Math.floor(sec / 60), s = sec % 60;
    return bn(String(m).padStart(2, "0")) + ":" + bn(String(s).padStart(2, "0"));
  }
  function fmtDuration(sec) {
    var h = Math.floor(sec / 3600), m = Math.round((sec % 3600) / 60);
    if (h > 0) return bn(h) + " ঘণ্টা " + bn(m) + " মিনিট";
    return bn(m) + " মিনিট";
  }
  function beep(freq, dur) {
    try {
      var ctx = beep._ctx || (beep._ctx = new (window.AudioContext || window.webkitAudioContext)());
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = freq; o.type = "sine";
      g.gain.setValueAtTime(0.18, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      o.connect(g); g.connect(ctx.destination);
      o.start(); o.stop(ctx.currentTime + dur);
    } catch (e) {}
  }
  function render() {
    $("pomoTime").textContent = fmt(state.left);
    $("pomoMode").textContent = state.mode === "focus" ? "🍅 ফোকাস" : "☕ বিরতি";
    panel.classList.toggle("break", state.mode === "break");
    var frac = state.total > 0 ? state.left / state.total : 0;
    $("pomoProg").style.strokeDashoffset = String(CIRC * (1 - frac));
    $("pomoDots").textContent = "●".repeat(state.cycle) + "○".repeat(Math.max(0, 4 - state.cycle));
    $("pomoStartBtn").textContent = state.running ? "⏸ থামাও" : "▶ শুরু করো";
    $("pomoSessions").textContent = bn(stats.sessions) + "টি";
    $("pomoToday").textContent = fmtDuration(stats.focusSec);
  }
  function setMode(mode, minutes) {
    state.mode = mode;
    state.total = state.left = minutes * 60;
    render();
  }
  function finish() {
    stop();
    if (state.mode === "focus") {
      stats.sessions += 1;
      stats.focusSec += state.total;
      saveStats(stats);
      if (window.PF) PF.recordMinutes(state.total / 60);
      state.cycle += 1;
      beep(880, 0.5); setTimeout(function () { beep(1174, 0.6); }, 350);
      var longBreak = state.cycle >= 4;
      if (longBreak) state.cycle = 0;
      setMode("break", longBreak ? 15 : state.breakMin);
      $("pomoNote").textContent = longBreak
        ? "🎉 ৪টা সেশন শেষ! এবার ১৫ মিনিটের লম্বা বিরতি নাও।"
        : "✅ সেশন শেষ! এবার " + bn(state.breakMin) + " মিনিট বিরতি — চোখটা বিশ্রাম দাও।";
    } else {
      beep(659, 0.5);
      setMode("focus", state.focusMin);
      $("pomoNote").textContent = "📚 বিরতি শেষ — আবার পড়ায় ফিরি!";
    }
    render();
  }
  function tick() {
    state.left = (state.endAt - Date.now()) / 1000;
    if (state.left <= 0) { state.left = 0; render(); finish(); return; }
    render();
  }
  function start() {
    if (state.running) { stop(); render(); return; }
    state.running = true;
    state.endAt = Date.now() + state.left * 1000;
    state.timerId = setInterval(tick, 250);
    render();
  }
  function stop() {
    state.running = false;
    if (state.timerId) clearInterval(state.timerId);
    state.timerId = null;
  }
  $("pomoStartBtn").addEventListener("click", start);
  $("pomoResetBtn").addEventListener("click", function () {
    stop();
    setMode("focus", state.focusMin);
    $("pomoNote").textContent = "২৫ মিনিট পড়া, ৫ মিনিট বিরতি — এই ছন্দেই এগিয়ে যাও।";
  });
  $("pomoSkipBtn").addEventListener("click", function () {
    stop();
    if (state.mode === "focus") setMode("break", state.breakMin);
    else setMode("focus", state.focusMin);
  });
  $("pomoApplyBtn").addEventListener("click", function () {
    var f = parseInt($("pomoFocusMin").value, 10);
    var b = parseInt($("pomoBreakMin").value, 10);
    if (f >= 1 && f <= 180) state.focusMin = f;
    if (b >= 1 && b <= 60) state.breakMin = b;
    stop();
    setMode("focus", state.focusMin);
    $("pomoNote").textContent = "নিজের মতো সাজানো হলো: " + bn(state.focusMin) + " মিনিট পড়া, " + bn(state.breakMin) + " মিনিট বিরতি।";
  });
  render();
})();
