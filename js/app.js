
      (function () {
        "use strict";

        /* ---------- helpers ---------- */
        var BN = ["০","১","২","৩","৪","৫","৬","৭","৮","৯"];
        function bn(n) {
          return String(n).replace(/[0-9]/g, function (d) { return BN[+d]; });
        }
        function pad(n) { return (n < 10 ? "0" : "") + n; }
        function $(id) { return document.getElementById(id); }
        function esc(s) {
          return String(s).replace(/[&<>"']/g, function (c) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
          });
        }
        var toastTimer = null;
        function toast(msg) {
          var t = $("toast");
          t.textContent = msg;
          t.classList.add("show");
          clearTimeout(toastTimer);
          toastTimer = setTimeout(function () { t.classList.remove("show"); }, 3200);
        }
        function fmtDuration(sec) {
          sec = Math.max(0, Math.round(sec));
          var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
          if (h > 0) return bn(h) + " ঘণ্টা " + bn(m) + " মিনিট";
          if (m > 0) return bn(m) + " মিনিট" + (s ? " " + bn(s) + " সেকেন্ড" : "");
          return bn(s) + " সেকেন্ড";
        }
        function timeGreeting(date) {
          var h = (date || new Date()).getHours();
          if (h >= 5 && h < 12) return "শুভ সকাল";
          if (h >= 12 && h < 16) return "শুভ দুপুর";
          if (h >= 16 && h < 19) return "শুভ বিকেল";
          if (h >= 19 && h < 22) return "শুভ সন্ধ্যা";
          return "শুভ রাত্রি";
        }
        function fmtClockTime(sec) {
          sec = Math.max(0, Math.ceil(sec));
          var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
          if (h > 0) return bn(h) + ":" + bn(pad(m)) + ":" + bn(pad(s));
          return bn(pad(m)) + ":" + bn(pad(s));
        }

        /* ---------- saved name (this device/browser only) ---------- */
        var NAME_KEY = "porar-focus-nam";
        var userName = "";
        try { userName = (localStorage.getItem(NAME_KEY) || "").trim(); } catch (e) {}
        function displayName() { return userName || "বন্ধু"; }
        function applyName() {
          refreshGreetingAndQuote();
          $("salamTitle").textContent =
            "আসসালামু আলাইকুম " + displayName() + ", " + timeGreeting() +
            "! কেমন আছেন ভাইয়া?";
          $("closingTitle").textContent = "আজকের পড়া শেষ, " + displayName();
        }

        /* ---------- state (this tab only) ---------- */
        var state = {
          type: "ফোকাস",
          subject: "ইংরেজি",
          mode: "countdown",        // countdown | stopwatch
          durationSec: 50 * 60,
          remainingSec: 50 * 60,
          elapsedSec: 0,
          running: false,
          endAt: 0,                 // timestamp when countdown ends
          startedAt: 0,             // timestamp when stopwatch segment began
          sessionStartClock: null,  // Date when current session first started
          vocab: [],
          formulas: [],
          plan: [],
          sessions: [],
          hideMeanings: false,
          spotIndex: 0
        };

        /* ---------- greeting, quote, clock ---------- */
        var quotes = [
          "প্রতিদিনের ছোট অগ্রগতিই বড় ফলের ভিত। আজকের দিনটা কাজে লাগাও।",
          "প্রতিযোগী অনেক, কিন্তু হাল না ছাড়া মানুষ কম। তুমি সেই কমের একজন হও।",
          "ভোরে ওঠা কঠিন, কিন্তু ভোরের পড়াটাই সবচেয়ে বেশি মনে থাকে।",
          "একটা অধ্যায় ভালো করে শেষ করা, দশটা অধ্যায় আধা-পড়ার চেয়ে ভালো।",
          "রিভিশন ছাড়া পড়া মানে বালতিতে পানি ভরা, যার তলায় ছিদ্র আছে।",
          "আজকের কষ্টটাই কালকের চাকরির চিঠি। মন দিয়ে পড়ো।",
          "ধীরে হলেও প্রতিদিন এগিয়ে যাও — থেমে যাওয়াটাই একমাত্র হার।"
        ];
        function refreshGreetingAndQuote() {
          var now = new Date(), h = now.getHours();
          var g = timeGreeting(now) + ", " + displayName();
          $("greeting").textContent = g;
          var dayIndex = Math.floor(now.getTime() / 86400000);
          $("quoteText").textContent = quotes[dayIndex % quotes.length];
        }
        function tickClock() {
          var now = new Date();
          var h24 = now.getHours();
          var period = h24 < 5 ? "রাত" : h24 < 12 ? "সকাল" : h24 < 16 ? "দুপুর" : h24 < 19 ? "বিকেল" : "সন্ধ্যা";
          var h12 = h24 % 12; if (h12 === 0) h12 = 12;
          $("clock").innerHTML =
            bn(h12) + ":" + bn(pad(now.getMinutes())) + ":" + bn(pad(now.getSeconds())) +
            " <small>" + period + "</small>";
          try {
            $("dateBn").textContent = new Intl.DateTimeFormat("bn-BD", {
              weekday: "long", day: "numeric", month: "long", year: "numeric"
            }).format(now);
          } catch (e) { $("dateBn").textContent = ""; }
          $("dateEn").textContent = now.toLocaleDateString("en-GB", {
            day: "numeric", month: "long", year: "numeric"
          });
          if (now.getMinutes() === 0 && now.getSeconds() === 0) refreshGreetingAndQuote();
        }
        refreshGreetingAndQuote();
        tickClock();
        setInterval(tickClock, 1000);

        /* ---------- theme ---------- */
        $("themeBtn").addEventListener("click", function () {
          var dark = document.body.getAttribute("data-theme") === "dark" ||
            (!document.body.getAttribute("data-theme") &&
              window.matchMedia("(prefers-color-scheme: dark)").matches);
          document.body.setAttribute("data-theme", dark ? "light" : "dark");
          this.textContent = dark ? "অন্ধকার মোড" : "আলো মোড";
        });

        /* ---------- focus-only mode ---------- */
        function setFocusOnly(on) {
          document.body.classList.toggle("focus-only", on);
          if (on && document.documentElement.requestFullscreen) {
            document.documentElement.requestFullscreen().catch(function () {});
          }
          if (!on && document.fullscreenElement && document.exitFullscreen) {
            document.exitFullscreen().catch(function () {});
          }
        }
        $("focusBtn").addEventListener("click", function () { setFocusOnly(true); });
        $("exitFocusBtn").addEventListener("click", function () { setFocusOnly(false); });

        /* ---------- chime ---------- */
        var audioCtx = null;
        function chime() {
          try {
            if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            if (audioCtx.state === "suspended") audioCtx.resume();
            [880, 1174.66, 1567.98].forEach(function (freq, i) {
              var osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
              osc.type = "sine"; osc.frequency.value = freq;
              var t = audioCtx.currentTime + i * 0.22;
              gain.gain.setValueAtTime(0.0001, t);
              gain.gain.exponentialRampToValueAtTime(0.25, t + 0.03);
              gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
              osc.connect(gain); gain.connect(audioCtx.destination);
              osc.start(t); osc.stop(t + 1);
            });
          } catch (e) { /* sound is a bonus, never a blocker */ }
        }

        /* ---------- wake lock (keep screen awake while studying) ---------- */
        var wakeLock = null;
        function requestWakeLock() {
          if ("wakeLock" in navigator) {
            navigator.wakeLock.request("screen").then(function (lock) {
              wakeLock = lock;
            }).catch(function () {});
          }
        }
        function releaseWakeLock() {
          if (wakeLock) { wakeLock.release().catch(function () {}); wakeLock = null; }
        }
        document.addEventListener("visibilitychange", function () {
          if (document.visibilityState === "visible" && state.running) requestWakeLock();
        });

        /* ---------- timer ---------- */
        var RING_C = 2 * Math.PI * 90;
        $("ringProg").style.strokeDasharray = RING_C;
        $("ringProg").style.strokeDashoffset = RING_C;

        function currentElapsed() {
          if (state.mode === "stopwatch") {
            return state.elapsedSec + (state.running ? (Date.now() - state.startedAt) / 1000 : 0);
          }
          return state.durationSec - currentRemaining();
        }
        function currentRemaining() {
          if (!state.running) return state.remainingSec;
          return Math.max(0, (state.endAt - Date.now()) / 1000);
        }
        function renderTimer() {
          var label = state.type === "বিরতি" ? "বিরতি" : state.type + " · " + state.subject;
          $("sessionLabel").textContent = label;
          document.body.classList.toggle("break-mode", state.type === "বিরতি");
          var frac;
          if (state.mode === "stopwatch") {
            var el = currentElapsed();
            $("bigTime").textContent = fmtClockTime(el);
            frac = (el % 3600) / 3600;
          } else {
            var rem = currentRemaining();
            $("bigTime").textContent = fmtClockTime(rem);
            frac = state.durationSec > 0 ? 1 - rem / state.durationSec : 0;
          }
          $("ringProg").style.strokeDashoffset = RING_C * (1 - Math.min(1, Math.max(0, frac)));
          $("startBtn").textContent = state.running ? "থামাও" :
            (currentElapsed() > 1 ? "আবার চালাও" : "শুরু করো");
          $("finishBtn").disabled = currentElapsed() < 5;
        }
        function setStatus(msg) { $("timerStatus").textContent = msg; }

        var tickId = null;
        function startTicking() {
          stopTicking();
          tickId = setInterval(function () {
            if (state.mode === "countdown" && state.running && currentRemaining() <= 0) {
              completeSession(true);
              return;
            }
            renderTimer();
          }, 250);
        }
        function stopTicking() { if (tickId) { clearInterval(tickId); tickId = null; } }

        function startPause() {
          if (state.running) {
            // pause
            if (state.mode === "countdown") state.remainingSec = currentRemaining();
            else state.elapsedSec = currentElapsed();
            state.running = false;
            stopTicking(); releaseWakeLock();
            setStatus("থামানো আছে — প্রস্তুত হলে আবার চালাও");
          } else {
            if (!state.sessionStartClock) state.sessionStartClock = new Date();
            if (state.mode === "countdown") {
              if (state.remainingSec <= 0) state.remainingSec = state.durationSec;
              state.endAt = Date.now() + state.remainingSec * 1000;
            } else {
              state.startedAt = Date.now();
            }
            state.running = true;
            startTicking(); requestWakeLock();
            setStatus(state.type === "বিরতি" ? "বিরতি চলছে — চোখটা বিশ্রাম দাও" : "মন দিয়ে পড়ো, আমি সময় দেখছি");
          }
          renderTimer();
        }
        function resetTimer(keepStatus) {
          state.running = false;
          stopTicking(); releaseWakeLock();
          state.remainingSec = state.durationSec;
          state.elapsedSec = 0;
          state.sessionStartClock = null;
          if (!keepStatus) setStatus("শুরু করতে তৈরি");
          renderTimer();
        }
        function logSession(seconds) {
          if (seconds < 5) return;
          state.sessions.push({
            type: state.type,
            subject: state.type === "বিরতি" ? "—" : state.subject,
            seconds: Math.round(seconds),
            startedAt: state.sessionStartClock || new Date(),
            endedAt: new Date()
          });
          renderSessions(); renderStats();
        }
        function completeSession(auto) {
          var secs = state.mode === "countdown" && auto ? state.durationSec : currentElapsed();
          var wasBreak = state.type === "বিরতি";
          logSession(secs);
          chime();
          resetTimer(true);
          if (wasBreak) {
            setStatus("বিরতি শেষ — আবার পড়ায় ফিরে যাও");
            toast("বিরতি শেষ। এবার আবার মন দিয়ে পড়ো, " + displayName() + "।");
          } else {
            setStatus("সেশন শেষ — খুব ভালো হয়েছে!");
            toast("সেশন শেষ! " + fmtDuration(secs) + " পড়া লগে জমা হয়েছে। একটু বিরতি নাও।");
          }
        }
        $("startBtn").addEventListener("click", startPause);
        $("finishBtn").addEventListener("click", function () { completeSession(false); });
        $("resetBtn").addEventListener("click", function () { resetTimer(false); });

        document.addEventListener("keydown", function (e) {
          var tag = (e.target && e.target.tagName) || "";
          if (e.code === "Space" && !/INPUT|TEXTAREA|SELECT|BUTTON/.test(tag)) {
            e.preventDefault();
            startPause();
          }
        });

        /* chips */
        function wireChips(containerId, attr, onPick) {
          var box = $(containerId);
          box.addEventListener("click", function (e) {
            var btn = e.target.closest("button[data-" + attr + "]");
            if (!btn) return;
            Array.prototype.forEach.call(box.querySelectorAll("button"), function (b) {
              b.setAttribute("aria-pressed", b === btn ? "true" : "false");
            });
            onPick(btn.getAttribute("data-" + attr));
          });
        }
        wireChips("typeChips", "type", function (v) {
          state.type = v;
          if (v === "বিরতি" && !state.running && currentElapsed() < 1) {
            setPreset(10, true);
          }
          renderTimer();
        });
        wireChips("subjectChips", "subject", function (v) {
          state.subject = v;
          renderTimer();
        });
        function setPreset(min, silent) {
          if (min === 0) {
            state.mode = "stopwatch";
          } else {
            state.mode = "countdown";
            state.durationSec = min * 60;
          }
          resetTimer(silent);
          if (!silent) {
            setStatus(min === 0 ? "চলমান ঘড়ি — যতক্ষণ পড়বে, সময় জমতে থাকবে" : "শুরু করতে তৈরি");
          }
        }
        wireChips("presetChips", "min", function (v) { setPreset(parseInt(v, 10), false); });
        $("customBtn").addEventListener("click", function () {
          var min = parseInt($("customMin").value, 10);
          if (!min || min < 1) { toast("আগে মিনিটের সংখ্যাটা লেখো।"); return; }
          Array.prototype.forEach.call($("presetChips").querySelectorAll("button"), function (b) {
            b.setAttribute("aria-pressed", "false");
          });
          setPreset(Math.min(min, 600), false);
          toast(bn(Math.min(min, 600)) + " মিনিটের টাইমার বসানো হয়েছে।");
        });

        /* ---------- stats + goal ---------- */
        function studySeconds() {
          return state.sessions.reduce(function (sum, s) {
            return sum + (s.type === "বিরতি" ? 0 : s.seconds);
          }, 0);
        }
        function renderStats() {
          var total = studySeconds();
          $("statTotal").textContent = total > 0 ? fmtDuration(total) : "০ মিনিট";
          $("statSessions").textContent = bn(state.sessions.filter(function (s) {
            return s.type !== "বিরতি";
          }).length);
          $("statWords").textContent = bn(state.vocab.length);
          var goalSec = parseInt($("goalSelect").value, 10) * 3600;
          var pct = Math.min(100, (total / goalSec) * 100);
          $("goalFill").style.width = pct + "%";
          if (total >= goalSec) {
            $("goalNote").textContent = "আজকের লক্ষ্য পূরণ হয়ে গেছে — অসাধারণ, " + displayName() + "! এখন বিশ্রামও জরুরি।";
          } else if (total > 0) {
            $("goalNote").textContent =
              "লক্ষ্যের " + bn(Math.floor(pct)) + "% হয়ে গেছে। আর " +
              fmtDuration(goalSec - total) + " বাকি — ধাপে ধাপে এগিয়ে যাও।";
          } else {
            $("goalNote").textContent = "লক্ষ্যের পথে প্রথম সেশনটা শুরু করলেই হিসাব এগোবে।";
          }
          scheduleAutoSave();
        }
        $("goalSelect").addEventListener("change", renderStats);

        /* ---------- vocab board ---------- */
        function renderSpotlight() {
          var box = $("spotlight");
          if (!state.vocab.length) {
            box.innerHTML = '<div class="spot-empty">শব্দ যোগ করলেই এখানে একটা করে বড় করে দেখাবে।</div>';
            return;
          }
          state.spotIndex = ((state.spotIndex % state.vocab.length) + state.vocab.length) % state.vocab.length;
          var item = state.vocab[state.spotIndex];
          box.innerHTML =
            '<div class="spot-word">' + esc(item.word) + "</div>" +
            '<div class="spot-mean">' +
              (state.hideMeanings ? "অর্থটা মনে মনে বলো তো…" : esc(item.meaning)) +
            "</div>";
        }
        function renderVocab() {
          var list = $("vocabList");
          list.innerHTML = state.vocab.map(function (item, i) {
            return "<li>" +
              '<span class="w">' + esc(item.word) + "</span>" +
              '<span class="m' + (state.hideMeanings ? " hidden-mean" : "") + '">' + esc(item.meaning) + "</span>" +
              '<button type="button" class="del-btn" data-del-vocab="' + i + '" aria-label="শব্দটা মুছে ফেলো">✕</button>' +
              "</li>";
          }).join("");
          $("vocabEmpty").style.display = state.vocab.length ? "none" : "";
          renderSpotlight();
          renderStats();
        }
        $("vocabForm").addEventListener("submit", function (e) {
          e.preventDefault();
          var word = $("vocabWord").value.trim(), mean = $("vocabMean").value.trim();
          if (!word) { toast("আগে শব্দটা লেখো।"); $("vocabWord").focus(); return; }
          state.vocab.push({ word: word, meaning: mean || "—" });
          $("vocabWord").value = ""; $("vocabMean").value = "";
          $("vocabWord").focus();
          renderVocab();
          toast("“" + word + "” বোর্ডে উঠে গেছে। সারাদিন চোখে পড়বে।");
        });
        $("vocabList").addEventListener("click", function (e) {
          var btn = e.target.closest("[data-del-vocab]");
          if (!btn) return;
          state.vocab.splice(parseInt(btn.getAttribute("data-del-vocab"), 10), 1);
          renderVocab();
        });
        $("hideMeanBtn").addEventListener("click", function () {
          state.hideMeanings = !state.hideMeanings;
          this.setAttribute("aria-pressed", state.hideMeanings ? "true" : "false");
          this.textContent = state.hideMeanings ? "অর্থগুলো আবার দেখাও" : "অর্থ লুকিয়ে নিজেকে যাচাই করো";
          renderVocab();
        });
        $("nextSpotBtn").addEventListener("click", function () {
          if (!state.vocab.length) { toast("আগে কয়েকটা শব্দ যোগ করো।"); return; }
          state.spotIndex += 1;
          renderSpotlight();
        });
        setInterval(function () {
          if (state.vocab.length > 1 && !document.hidden) {
            state.spotIndex += 1;
            renderSpotlight();
          }
        }, 20000);

        /* ---------- formula board ---------- */
        function renderFormulas() {
          $("formulaList").innerHTML = state.formulas.map(function (item, i) {
            return "<li>" +
              '<span class="w">' + esc(item.title) + "</span>" +
              '<span class="formula-text">' + esc(item.text) + "</span>" +
              '<button type="button" class="del-btn" data-del-formula="' + i + '" aria-label="সূত্রটা মুছে ফেলো">✕</button>' +
              "</li>";
          }).join("");
          $("formulaEmpty").style.display = state.formulas.length ? "none" : "";
        }
        $("formulaForm").addEventListener("submit", function (e) {
          e.preventDefault();
          var title = $("formulaTitle").value.trim(), text = $("formulaText").value.trim();
          if (!text) { toast("আগে সূত্রটা লেখো।"); $("formulaText").focus(); return; }
          state.formulas.push({ title: title || "সূত্র", text: text });
          $("formulaTitle").value = ""; $("formulaText").value = "";
          $("formulaTitle").focus();
          renderFormulas();
          toast("সূত্রটা বোর্ডে উঠে গেছে।");
        });
        $("formulaList").addEventListener("click", function (e) {
          var btn = e.target.closest("[data-del-formula]");
          if (!btn) return;
          state.formulas.splice(parseInt(btn.getAttribute("data-del-formula"), 10), 1);
          renderFormulas();
        });

        /* ---------- plan ---------- */
        function fmtPlanTime(t) {
          if (!t) return "—";
          var parts = t.split(":"), h = parseInt(parts[0], 10), m = parts[1] || "00";
          var period = h < 5 ? "রাত" : h < 12 ? "সকাল" : h < 16 ? "দুপুর" : h < 19 ? "বিকেল" : "সন্ধ্যা";
          var h12 = h % 12; if (h12 === 0) h12 = 12;
          return period + " " + bn(h12) + ":" + bn(m);
        }
        function renderPlan() {
          $("planList").innerHTML = state.plan.map(function (item, i) {
            return '<li class="' + (item.done ? "done" : "") + '">' +
              '<span class="ptime">' + esc(fmtPlanTime(item.time)) + "</span>" +
              '<span class="ptask">' + esc(item.task) + "</span>" +
              '<button type="button" class="done-btn" data-plan-done="' + i + '">' +
                (item.done ? "হয়ে গেছে ✓" : "হয়েছে") + "</button>" +
              '<button type="button" class="del-btn" data-plan-del="' + i + '" aria-label="কাজটা মুছে ফেলো">✕</button>' +
              "</li>";
          }).join("");
          $("planEmpty").style.display = state.plan.length ? "none" : "";
        }
        $("planForm").addEventListener("submit", function (e) {
          e.preventDefault();
          var task = $("planTask").value.trim();
          if (!task) { toast("আগে কাজটা লেখো।"); $("planTask").focus(); return; }
          state.plan.push({ time: $("planTime").value, task: task, done: false });
          state.plan.sort(function (a, b) { return (a.time || "99:99").localeCompare(b.time || "99:99"); });
          $("planTask").value = "";
          $("planTask").focus();
          renderPlan();
        });
        $("planList").addEventListener("click", function (e) {
          var doneBtn = e.target.closest("[data-plan-done]");
          var delBtn = e.target.closest("[data-plan-del]");
          if (doneBtn) {
            var i = parseInt(doneBtn.getAttribute("data-plan-done"), 10);
            state.plan[i].done = !state.plan[i].done;
            renderPlan();
            if (state.plan[i].done) toast("ভালো! রুটিনের একটা কাজ শেষ।");
          } else if (delBtn) {
            state.plan.splice(parseInt(delBtn.getAttribute("data-plan-del"), 10), 1);
            renderPlan();
          }
        });

        /* ---------- sessions + report ---------- */
        function fmtTimeOfDay(d) {
          var h = d.getHours(), h12 = h % 12; if (h12 === 0) h12 = 12;
          var period = h < 5 ? "রাত" : h < 12 ? "সকাল" : h < 16 ? "দুপুর" : h < 19 ? "বিকেল" : "সন্ধ্যা";
          return period + " " + bn(h12) + ":" + bn(pad(d.getMinutes()));
        }
        function renderSessions() {
          $("sessionList").innerHTML = state.sessions.map(function (s, i) {
            return "<li>" +
              '<span class="s-type">' + esc(s.type) + (s.subject !== "—" ? " · " + esc(s.subject) : "") + "</span>" +
              '<span class="s-dur">' + esc(fmtDuration(s.seconds)) + "</span>" +
              '<span class="s-when">' + esc(fmtTimeOfDay(s.startedAt)) + " – " + esc(fmtTimeOfDay(s.endedAt)) + "</span>" +
              '<button type="button" class="del-btn" data-del-session="' + i + '" aria-label="সেশনটা মুছে ফেলো">✕</button>' +
              "</li>";
          }).join("");
          $("sessionEmpty").style.display = state.sessions.length ? "none" : "";
        }
        $("sessionList").addEventListener("click", function (e) {
          var btn = e.target.closest("[data-del-session]");
          if (!btn) return;
          state.sessions.splice(parseInt(btn.getAttribute("data-del-session"), 10), 1);
          renderSessions(); renderStats();
        });

        function buildReport() {
          var now = new Date();
          var lines = [];
          lines.push("পড়ার দিনের রিপোর্ট — " + displayName());
          lines.push("তারিখ: " + now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }));
          lines.push("লক্ষ্য: বিসিএস + ব্যাংক প্রস্তুতি");
          lines.push("");
          lines.push("আজকের মোট পড়া: " + fmtDuration(studySeconds()) +
            " (লক্ষ্য " + bn($("goalSelect").value) + " ঘণ্টা)");
          lines.push("");
          lines.push("— সেশনগুলো —");
          if (state.sessions.length) {
            state.sessions.forEach(function (s, i) {
              lines.push(bn(i + 1) + ". " + s.type +
                (s.subject !== "—" ? " (" + s.subject + ")" : "") +
                " — " + fmtDuration(s.seconds) +
                " [" + fmtTimeOfDay(s.startedAt) + " – " + fmtTimeOfDay(s.endedAt) + "]");
            });
          } else lines.push("(আজ কোনো সেশন লগ হয়নি)");
          var bySubject = {};
          state.sessions.forEach(function (s) {
            if (s.type !== "বিরতি") bySubject[s.subject] = (bySubject[s.subject] || 0) + s.seconds;
          });
          var subjects = Object.keys(bySubject);
          if (subjects.length) {
            lines.push("");
            lines.push("— বিষয় অনুযায়ী পড়া —");
            subjects.forEach(function (sub) {
              lines.push(sub + ": " + fmtDuration(bySubject[sub]));
            });
          }
          lines.push("");
          lines.push("— আজকের রুটিন —");
          if (state.plan.length) {
            state.plan.forEach(function (p) {
              lines.push((p.done ? "[হয়েছে] " : "[বাকি] ") + fmtPlanTime(p.time) + " — " + p.task);
            });
          } else lines.push("(রুটিন সাজানো হয়নি)");
          lines.push("");
          lines.push("— আজকের কঠিন শব্দ (" + bn(state.vocab.length) + "টা) —");
          if (state.vocab.length) {
            state.vocab.forEach(function (v, i) {
              lines.push(bn(i + 1) + ". " + v.word + " — " + v.meaning);
            });
          } else lines.push("(কোনো শব্দ লেখা হয়নি)");
          lines.push("");
          lines.push("— আজকের সূত্র —");
          if (state.formulas.length) {
            state.formulas.forEach(function (f, i) {
              lines.push(bn(i + 1) + ". " + f.title + ": " + f.text);
            });
          } else lines.push("(কোনো সূত্র লেখা হয়নি)");
          lines.push("");
          lines.push("— আজ যা যা পড়লাম —");
          lines.push($("noteDone").value.trim() || "(লেখা হয়নি)");
          lines.push("");
          lines.push("— যেখানে আটকালাম —");
          lines.push($("noteStuck").value.trim() || "(লেখা হয়নি)");
          lines.push("");
          lines.push("— কালকের পরিকল্পনা —");
          lines.push($("noteTomorrow").value.trim() || "(লেখা হয়নি)");
          lines.push("");
          return lines.join("\n");
        }
        $("downloadBtn").addEventListener("click", function () {
          var now = new Date();
          var name = "porar-report-" + now.getFullYear() + "-" +
            pad(now.getMonth() + 1) + "-" + pad(now.getDate()) + ".txt";
          var blob = new Blob(["\ufeff" + buildReport()], { type: "text/plain;charset=utf-8" });
          var url = URL.createObjectURL(blob);
          var a = document.createElement("a");
          a.href = url; a.download = name;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
          toast("রিপোর্ট নেমে গেছে। ফাইলটা নিজের ফোল্ডারে রেখে দাও।");
        });
        $("copyBtn").addEventListener("click", function () {
          var text = buildReport();
          function done() { toast("রিপোর্ট কপি হয়ে গেছে। যেখানে খুশি বসিয়ে রাখো।"); }
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(done).catch(function () { fallbackCopy(); });
          } else fallbackCopy();
          function fallbackCopy() {
            var ta = document.createElement("textarea");
            ta.value = text;
            ta.style.position = "fixed"; ta.style.opacity = "0";
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand("copy"); done(); }
            catch (e) { toast("কপি করা গেল না — ডাউনলোড বোতামটা ব্যবহার করো।"); }
            ta.remove();
          }
        });


        /* ---------- Bengali + Hijri dates ---------- */
        function bengaliDate(now) {
          var months = ["বৈশাখ","জ্যৈষ্ঠ","আষাঢ়","শ্রাবণ","ভাদ্র","আশ্বিন","কার্তিক","অগ্রহায়ণ","পৌষ","মাঘ","ফাল্গুন","চৈত্র"];
          var y = now.getFullYear();
          var startYear = (now >= new Date(y, 3, 14)) ? y : y - 1; // 1 Boishakh = 14 April
          var bengYear = startYear - 593;
          var start = new Date(startYear, 3, 14);
          var dayIndex = Math.floor((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - start) / 86400000);
          var leap = ((startYear + 1) % 4 === 0 && (startYear + 1) % 100 !== 0) || (startYear + 1) % 400 === 0;
          var lengths = [31,31,31,31,31,31,30,30,30,30, leap ? 30 : 29, 30];
          var m = 0;
          while (dayIndex >= lengths[m]) { dayIndex -= lengths[m]; m++; }
          return bn(dayIndex + 1) + " " + months[m] + ", " + bn(bengYear) + " বঙ্গাব্দ";
        }
        function hijriDate(now) {
          try {
            var parts = new Intl.DateTimeFormat("bn-BD-u-ca-islamic", {
              day: "numeric", month: "long", year: "numeric"
            }).formatToParts(now);
            var get = function (t) {
              var part = parts.filter(function (x) { return x.type === t; })[0];
              return part ? part.value : "";
            };
            return get("day") + " " + get("month") + ", " + get("year") + " হিজরি";
          } catch (e) { return "—"; }
        }

        /* ---------- sunrise / sunset (computed on the page) ---------- */
        var PLACES = {
          shahbag:    { name: "শাহবাগ, ঢাকা", lat: 23.738, lng: 90.395, tz: "Asia/Dhaka" },
          shyamnagar: { name: "শ্যামনগর, সাতক্ষীরা", lat: 22.3306, lng: 89.1022, tz: "Asia/Dhaka" },
          satkhira:   { name: "সাতক্ষীরা সদর", lat: 22.7185, lng: 89.0705, tz: "Asia/Dhaka" },
          khulna:     { name: "খুলনা", lat: 22.8456, lng: 89.5403, tz: "Asia/Dhaka" },
          chattogram: { name: "চট্টগ্রাম", lat: 22.3569, lng: 91.7832, tz: "Asia/Dhaka" },
          rajshahi:   { name: "রাজশাহী", lat: 24.3745, lng: 88.6042, tz: "Asia/Dhaka" },
          sylhet:     { name: "সিলেট", lat: 24.9045, lng: 91.8611, tz: "Asia/Dhaka" },
          barishal:   { name: "বরিশাল", lat: 22.701, lng: 90.3535, tz: "Asia/Dhaka" },
          rangpur:    { name: "রংপুর", lat: 25.7439, lng: 89.2752, tz: "Asia/Dhaka" },
          mymensingh: { name: "ময়মনসিংহ", lat: 24.7471, lng: 90.4203, tz: "Asia/Dhaka" },
          cumilla:    { name: "কুমিল্লা", lat: 23.4607, lng: 91.1809, tz: "Asia/Dhaka" }
        };
        /* Every বিভাগ → জেলা → উপজেলা of Bangladesh with coordinates,
           embedded so the hand picker works fully offline.
           [বিভাগ, Division, [[জেলা, lat, lng, District,
             [[উপজেলা, lat, lng, Upazila], ...]], ...]] */
        var BD_GEO = [["ঢাকা","Dhaka",[["নরসিংদী",23.9322,90.7154,"Narsingdi",[["বেলাবো",24.1015,90.8487,"Belabo"],["মনোহরদী",24.1608,90.7308,"Manohardi"],["নরসিংদী সদর",23.8691,90.708,"Narsingdi Sadar"],["পলাশ",23.9564,90.6499,"Palash"],["রায়পুরা",23.9619,90.8721,"Raipura"],["শিবপুর",24.0276,90.747,"Shibpur"]]],["গাজীপুর",24.0023,90.4264,"Gazipur",[["কালীগঞ্জ",23.9648,90.5552,"Kaliganj"],["কালিয়াকৈর",24.1022,90.2656,"Kaliakair"],["কাপাসিয়া",24.1478,90.6005,"Kapasia"],["গাজীপুর সদর",24.0849,90.4248,"Gazipur Sadar"],["শ্রীপুর",24.2058,90.4436,"Sreepur"]]],["শরীয়তপুর",23.206,90.3478,"Shariatpur",[["শরিয়তপুর সদর",23.2188,90.3167,"Shariatpur Sadar"],["নড়িয়া",23.3058,90.4277,"Naria"],["জাজিরা",23.3656,90.3237,"Zajira"],["গোসাইরহাট",23.0817,90.4569,"Gosairhat"],["ভেদরগঞ্জ",23.2477,90.5136,"Bhedarganj"],["ডামুড্যা",23.1399,90.4226,"Damudya"]]],["নারায়ণগঞ্জ",23.6337,90.4965,"Narayanganj",[["আড়াইহাজার",23.7643,90.6694,"Araihazar"],["বন্দর",23.6409,90.5455,"Bandar"],["নারায়নগঞ্জ সদর",23.6127,90.4697,"Narayanganj Sadar"],["রূপগঞ্জ",23.8124,90.54,"Rupganj"],["সোনারগাঁ",23.6747,90.5943,"Sonargaon"]]],["টাঙ্গাইল",24.2641,89.918,"Tangail",[["বাসাইল",24.2338,90.0402,"Basail"],["ভুয়াপুর",24.4772,89.8159,"Bhuanpur"],["দেলদুয়ার",24.1475,89.939,"Delduar"],["ঘাটাইল",24.4737,90.053,"Ghatail"],["গোপালপুর",24.5724,89.9018,"Gopalpur"],["মধুপুর",24.6501,90.0623,"Madhupur"],["মির্জাপুর",24.1181,90.1072,"Mirzapur"],["নাগরপুর",24.0506,89.8755,"Nagarpur"],["সখিপুর",24.3063,90.1749,"Sakhipur"],["টাঙ্গাইল সদর",24.2596,89.8671,"Tangail Sadar"],["কালিহাতী",24.3597,89.9467,"Kalihati"],["ধনবাড়ী",24.6875,89.9335,"Dhanbari"]]],["কিশোরগঞ্জ",24.4449,90.7766,"Kishoreganj",[["ইটনা",24.5509,91.0841,"Itna"],["কটিয়াদী",24.2952,90.8208,"Katiadi"],["ভৈরব",24.1022,90.9812,"Bhairab"],["তাড়াইল",24.5509,90.8905,"Tarail"],["হোসেনপুর",24.4483,90.6634,"Hossainpur"],["পাকুন্দিয়া",24.3215,90.6937,"Pakundia"],["কুলিয়ারচর",24.1531,90.8866,"Kuliarchar"],["কিশোরগঞ্জ সদর",24.426,90.7833,"Kishoreganj Sadar"],["করিমগঞ্জ",24.4543,90.8964,"Karimganj"],["বাজিতপুর",24.2266,90.9485,"Bajitpur"],["অষ্টগ্রাম",24.3236,91.1225,"Austagram"],["মিঠামইন",24.4331,91.1109,"Mithamain"],["নিকলী",24.3383,90.9609,"Nikli"]]],["মানিকগঞ্জ",23.8602,90.0018,"Manikganj",[["হরিরামপুর",23.7207,89.9459,"Harirampur"],["সাটুরিয়া",23.9585,90.001,"Saturia"],["মানিকগঞ্জ সদর",23.8367,90.03,"Manikganj Sadar"],["ঘিওর",23.8744,89.9039,"Ghior"],["শিবালয়",23.8384,89.8108,"Shibalay"],["দৌলতপুর",23.9562,89.7986,"Daulatpur"],["সিংগাইর",23.7834,90.154,"Singair"]]],["ঢাকা",23.7115,90.4111,"Dhaka",[["সাভার",23.88,90.2806,"Savar"],["ধামরাই",23.939,90.1408,"Dhamrai"],["কেরাণীগঞ্জ",23.6943,90.3437,"Keraniganj"],["নবাবগঞ্জ",23.6724,90.1608,"Nawabganj"],["দোহার",23.6016,90.1084,"Dohar"]]],["মুন্সিগঞ্জ",23.5436,90.5354,"Munshiganj",[["মুন্সিগঞ্জ সদর",23.4875,90.5261,"Munshiganj Sadar"],["শ্রীনগর",23.5464,90.2636,"Sreenagar"],["সিরাজদিখান",23.5976,90.358,"Sirajdikhan"],["লৌহজং",23.4692,90.3435,"Louhajang"],["গজারিয়া",23.5472,90.629,"Gazaria"],["টংগীবাড়ি",23.4748,90.4528,"Tongibari"]]],["রাজবাড়ী",23.7574,89.6445,"Rajbari",[["রাজবাড়ী সদর",23.7172,89.6561,"Rajbari Sadar"],["গোয়ালন্দ",23.7558,89.7652,"Goalanda"],["পাংশা",23.789,89.3878,"Pangsha"],["বালিয়াকান্দি",23.6506,89.5517,"Baliakandi"],["কালুখালী",23.7419,89.4753,"Kalukhali"]]],["মাদারীপুর",23.1641,90.1897,"Madaripur",[["মাদারীপুর সদর",23.1912,90.1784,"Madaripur Sadar"],["শিবচর",23.3732,90.176,"Shibchar"],["কালকিনি",23.067,90.2807,"Kalkini"],["রাজৈর",23.2021,90.0386,"Rajoir"],["ডাসার",23.092,90.1607,"Dasar"]]],["গোপালগঞ্জ",23.0051,89.8266,"Gopalganj",[["গোপালগঞ্জ সদর",23.0606,89.8477,"Gopalganj Sadar"],["কাশিয়ানী",23.1913,89.7952,"Kashiani"],["টুংগীপাড়া",22.9236,89.9022,"Tungipara"],["কোটালীপাড়া",23.0105,90.0202,"Kotalipara"],["মুকসুদপুর",23.2661,89.9158,"Muksudpur"]]],["ফরিদপুর",23.6071,89.8429,"Faridpur",[["ফরিদপুর সদর",23.5974,89.8127,"Faridpur Sadar"],["আলফাডাঙ্গা",23.2951,89.6703,"Alfadanga"],["বোয়ালমারী",23.3987,89.6924,"Boalmari"],["সদরপুর",23.4984,90.0509,"Sadarpur"],["নগরকান্দা",23.4343,89.8956,"Nagarkanda"],["ভাঙ্গা",23.3891,90.01,"Bhanga"],["চরভদ্রাসন",23.5901,89.9801,"Char Bhadrasan"],["মধুখালী",23.5411,89.6111,"Madhukhali"],["সালথা",23.418,89.8008,"Saltha"]]]]],["চট্টগ্রাম","Chattogram",[["কুমিল্লা",23.4683,91.1788,"Cumilla",[["দেবিদ্বার",23.5797,90.9981,"Debidwar"],["বরুড়া",23.3569,91.04,"Barura"],["ব্রাহ্মণপাড়া",23.647,91.096,"Brahmanpara"],["চান্দিনা",23.4463,90.9448,"Chandina"],["চৌদ্দগ্রাম",23.2218,91.2797,"Chauddagram"],["দাউদকান্দি",23.5029,90.7731,"Daudkandi"],["হোমনা",23.68,90.8115,"Homna"],["লাকসাম",23.2314,91.1049,"Laksam"],["মুরাদনগর",23.6781,90.9428,"Muradnagar"],["নাঙ্গলকোট",23.1403,91.2091,"Nangalkot"],["কুমিল্লা আদর্শ সদর",23.4798,91.1567,"Adarsha Sadar"],["মেঘনা",23.6258,90.6902,"Meghna"],["মনোহরগঞ্জ",23.1385,91.0667,"Manoharganj"],["সদর দক্ষিণ",23.3883,91.2022,"Sadar Dakkhin"],["তিতাস",23.5909,90.7955,"Titas"],["বুড়িচং",23.5352,91.1169,"Burichang"],["লালমাই",23.2977,91.1594,"Lalmai"]]],["ফেনী",23.0232,91.3841,"Feni",[["ছাগলনাইয়া",23.0202,91.5065,"Chhagalnaiya"],["ফেনী সদর",22.9907,91.4159,"Feni Sadar"],["সোনাগাজী",22.8538,91.3969,"Sonagazi"],["ফুলগাজী",23.1185,91.4416,"Fulgazi"],["পরশুরাম",23.2024,91.4385,"Parashuram"],["দাগনভূঞা",22.972,91.3,"Daganbhuiyan"]]],["ব্রাহ্মণবাড়িয়া",23.9571,91.1119,"Brahmanbaria",[["ব্রাহ্মণবাড়িয়া সদর",23.9499,91.1159,"Brahmanbaria Sadar"],["কসবা",23.7609,91.1313,"Kasba"],["নাসিরনগর",24.1823,91.1871,"Nasirnagar"],["সরাইল",24.1025,91.1132,"Sarail"],["আশুগঞ্জ",24.0181,91.0183,"Ashuganj"],["আখাউড়া",23.8407,91.1902,"Akhaura"],["নবীনগর",23.8633,90.9797,"Nabinagar"],["বাঞ্ছারামপুর",23.7805,90.8073,"Banchharampur"],["বিজয়নগর",23.9915,91.2274,"Bijoynagar"]]],["রাঙ্গামাটি",22.6556,92.1754,"Rangamati",[["রাঙ্গামাটি সদর",22.6451,92.2014,"Rangamati Sadar"],["কাপ্তাই",22.4624,92.2017,"Kaptai"],["কাউখালী",22.6235,92.0123,"Kawkhali"],["বাঘাইছড়ি",23.3828,92.2371,"Baghaichhari"],["বরকল",22.831,92.3461,"Barkal"],["লংগদু",22.9701,92.2167,"Langadu"],["রাজস্থলী",22.3716,92.2446,"Rajasthali"],["বিলাইছড়ি",22.2574,92.4831,"Belaichhari"],["জুরাছড়ি",22.5593,92.4555,"Jurachhari"],["নানিয়ারচর",22.8337,92.0726,"Naniarchar"]]],["নোয়াখালী",22.8696,91.0994,"Noakhali",[["নোয়াখালী সদর",22.8083,91.0487,"Noakhali Sadar"],["কোম্পানীগঞ্জ",22.7587,91.3008,"Companiganj"],["বেগমগঞ্জ",22.9309,91.0943,"Begumganj"],["হাতিয়া",22.3482,91.0914,"Hatiya"],["সুবর্ণচর",22.6192,91.1564,"Subarnachar"],["কবিরহাট",22.8109,91.1993,"Kabirhat"],["সেনবাগ",22.9906,91.2127,"Senbag"],["চাটখিল",23.0533,90.9637,"Chatkhil"],["সোনাইমুড়ী",23.0263,91.0778,"Sonaimuri"]]],["চাঁদপুর",23.2333,90.6713,"Chandpur",[["হাইমচর",23.0766,90.6172,"Haimchar"],["কচুয়া",23.3593,90.8829,"Kachua"],["শাহরাস্তি",23.2059,90.9569,"Shahrasti"],["চাঁদপুর সদর",23.2318,90.6514,"Chandpur Sadar"],["মতলব দক্ষিণ",23.3482,90.7473,"Matlab Dakkhin"],["হাজীগঞ্জ",23.2578,90.8375,"Hajiganj"],["মতলব উত্তর",23.4101,90.6411,"Matlab Uttar"],["ফরিদগঞ্জ",23.1442,90.7619,"Faridganj"]]],["লক্ষ্মীপুর",22.9425,90.8412,"Lakshmipur",[["লক্ষ্মীপুর সদর",22.9113,90.8439,"Lakshmipur Sadar"],["কমলনগর",22.7574,90.8538,"Kamalnagar"],["রায়পুর",23.0047,90.7315,"Raipur"],["রামগতি",22.6249,90.9222,"Ramgati"],["রামগঞ্জ",23.0968,90.8727,"Ramganj"]]],["চট্টগ্রাম",22.3351,91.8341,"Chattogram",[["রাঙ্গুনিয়া",22.4662,92.0683,"Rangunia"],["সীতাকুন্ড",22.543,91.6569,"Sitakunda"],["মীরসরাই",22.8039,91.5476,"Mirsarai"],["পটিয়া",22.2931,91.9874,"Patiya"],["সন্দ্বীপ",22.5106,91.4579,"Sandwip"],["বাঁশখালী",22.0173,91.9381,"Banshkhali"],["বোয়ালখালী",22.3773,91.9662,"Boalkhali"],["আনোয়ারা",22.1976,91.8787,"Anwara"],["চন্দনাইশ",22.2124,92.0645,"Chandanaish"],["সাতকানিয়া",22.1059,92.0595,"Satkania"],["লোহাগাড়া",21.9861,92.112,"Lohagara"],["হাটহাজারী",22.5262,91.7978,"Hathazari"],["ফটিকছড়ি",22.7555,91.7489,"Fatikchhari"],["রাউজান",22.5197,91.9173,"Raozan"],["কর্ণফুলী",22.2872,91.846,"Karnaphuli"]]],["কক্সবাজার",21.4432,91.9738,"Cox's Bazar",[["কক্সবাজার সদর",21.4661,92.0156,"Coxs Bazar Sadar"],["চকরিয়া",21.7411,92.0517,"Chakaria"],["কুতুবদিয়া",21.838,91.8625,"Kutubdia"],["উখিয়া",21.2281,92.1153,"Ukhia"],["মহেশখালী",21.6072,91.9196,"Maheshkhali"],["পেকুয়া",21.8159,91.9447,"Pekua"],["রামু",21.4388,92.1204,"Ramu"],["টেকনাফ",20.9693,92.2371,"Teknaf"],["ঈদগাঁও",21.5558,92.0592,"Eidgaon"]]],["খাগড়াছড়ি",23.1193,91.9847,"Khagrachhari",[["খাগড়াছড়ি সদর",23.1584,91.9983,"Khagrachhari Sadar"],["দিঘীনালা",23.4158,92.059,"Dighinala"],["পানছড়ি",23.3422,91.9246,"Panchhari"],["লক্ষীছড়ি",22.7836,91.9311,"Lakkhichhari"],["মহালছড়ি",22.9835,92.0495,"Mahalchhari"],["মানিকছড়ি",22.8519,91.8268,"Manikchhari"],["রামগড়",22.954,91.7761,"Ramgarh"],["মাটিরাঙ্গা",23.1627,91.8549,"Matiranga"],["গুইমারা",22.9582,91.9226,"Guimara"]]],["বান্দরবান",22.1953,92.2184,"Bandarban",[["বান্দরবান সদর",22.0655,92.2327,"Bandarban Sadar"],["আলীকদম",21.5962,92.4034,"Alikadam"],["নাইক্ষ্যংছড়ি",21.4714,92.243,"Naikkhongchhari"],["রোয়াংছড়ি",22.1994,92.3519,"Rowangchhari"],["লামা",21.8103,92.2116,"Lama"],["রুমা",22.0078,92.4486,"Ruma"],["থানচি",21.6426,92.5333,"Thanchi"]]]]],["খুলনা","Khulna",[["যশোর",23.1664,89.2081,"Jashore",[["মণিরামপুর",23.0065,89.2199,"Manirampur"],["অভয়নগর",23.0177,89.4197,"Abhaynagar"],["বাঘারপাড়া",23.2425,89.3354,"Bagharpara"],["চৌগাছা",23.2633,89.0233,"Chaugachha"],["ঝিকরগাছা",23.0687,89.0543,"Jhikargachha"],["কেশবপুর",22.8804,89.2315,"Keshabpur"],["যশোর সদর",23.1825,89.2189,"Jashore Sadar"],["শার্শা",23.0448,88.9411,"Sharsha"]]],["সাতক্ষীরা",22.7181,89.0687,"Satkhira",[["আশাশুনি",22.5192,89.1874,"Ashashuni"],["দেবহাটা",22.5965,89.0135,"Debhata"],["কলারোয়া",22.8803,89.0302,"Kalaroa"],["সাতক্ষীরা সদর",22.7203,89.0383,"Satkhira Sadar"],["শ্যামনগর",22.0122,89.1806,"Shyamnagar"],["তালা",22.7399,89.2106,"Tala"],["কালিগঞ্জ",22.4474,89.0624,"Kaliganj"]]],["মেহেরপুর",23.7622,88.6318,"Meherpur",[["মুজিবনগর",23.668,88.6207,"Mujibnagar"],["মেহেরপুর সদর",23.7653,88.6614,"Meherpur Sadar"],["গাংনী",23.8574,88.7707,"Gangni"]]],["নড়াইল",23.1725,89.5127,"Narail",[["নড়াইল সদর",23.1549,89.4951,"Narail Sadar"],["লোহাগড়া",23.2042,89.6242,"Lohagara"],["কালিয়া",23.0292,89.6416,"Kalia"]]],["চুয়াডাঙ্গা",23.6402,88.8418,"Chuadanga",[["চুয়াডাঙ্গা সদর",23.5895,88.8854,"Chuadanga Sadar"],["আলমডাঙ্গা",23.7295,88.9082,"Alamdanga"],["দামুড়হুদা",23.592,88.7398,"Damurhuda"],["জীবননগর",23.443,88.8503,"Jibannagar"]]],["কুষ্টিয়া",23.9013,89.1205,"Kushtia",[["কুষ্টিয়া সদর",23.8245,89.0898,"Kushtia Sadar"],["কুমারখালী",23.8582,89.2103,"Kumarkhali"],["খোকসা",23.8108,89.3004,"Khoksa"],["মিরপুর",23.8972,88.9862,"Mirpur"],["দৌলতপুর",24.0343,88.8355,"Daulatpur"],["ভেড়ামারা",24.0563,88.9812,"Bheramara"]]],["মাগুরা",23.4873,89.42,"Magura",[["শালিখা",23.3477,89.3593,"Shalikha"],["শ্রীপুর",23.5977,89.4241,"Sreepur"],["মাগুরা সদর",23.4519,89.4124,"Magura Sadar"],["মহম্মদপুর",23.4001,89.5507,"Mohammadpur"]]],["খুলনা",22.8158,89.5687,"Khulna",[["পাইকগাছা",22.5901,89.3402,"Paikgachha"],["ফুলতলা",22.9483,89.4542,"Phultala"],["দিঘলিয়া",22.9215,89.5538,"Dighalia"],["রূপসা",22.8192,89.6362,"Rupsa"],["তেরখাদা",22.914,89.6551,"Terokhada"],["ডুমুরিয়া",22.8058,89.398,"Dumuria"],["বটিয়াঘাটা",22.7133,89.5149,"Batiaghata"],["দাকোপ",22.242,89.5264,"Dacope"],["কয়রা",22.0779,89.3951,"Koyra"]]],["বাগেরহাট",22.6516,89.7859,"Bagerhat",[["ফকিরহাট",22.7426,89.6661,"Fakirhat"],["বাগেরহাট সদর",22.6761,89.7627,"Bagerhat Sadar"],["মোল্লাহাট",22.8842,89.773,"Mollahat"],["শরণখোলা",22.0631,89.8217,"Sharankhola"],["রামপাল",22.5903,89.6514,"Rampal"],["মোড়েলগঞ্জ",22.4833,89.8342,"Morelganj"],["কচুয়া",22.6521,89.8739,"Kachua"],["মোংলা",22.1165,89.6597,"Mongla"],["চিতলমারী",22.8111,89.8653,"Chitalmari"]]],["ঝিনাইদহ",23.5448,89.1539,"Jhenaidah",[["ঝিনাইদহ সদর",23.5164,89.1575,"Jhenaidah Sadar"],["শৈলকুপা",23.6636,89.2426,"Shailkupa"],["হরিণাকুন্ডু",23.6435,89.0769,"Harinakundu"],["কালীগঞ্জ",23.3696,89.1523,"Kaliganj"],["কোটচাঁদপুর",23.445,89.0014,"Kotchandpur"],["মহেশপুর",23.3202,88.8597,"Maheshpur"]]]]],["রাজশাহী","Rajshahi",[["সিরাজগঞ্জ",24.4534,89.7007,"Sirajganj",[["বেলকুচি",24.2979,89.7015,"Belkuchi"],["চৌহালি",24.1394,89.7574,"Chouhali"],["কামারখন্দ",24.3775,89.6423,"Kamarkhanda"],["কাজীপুর",24.6716,89.6889,"Kazipur"],["রায়গঞ্জ",24.4922,89.5153,"Rayganj"],["শাহজাদপুর",24.163,89.6307,"Shahjadpur"],["সিরাজগঞ্জ সদর",24.4943,89.6896,"Sirajganj Sadar"],["তাড়াশ",24.4454,89.3578,"Tarash"],["উল্লাপাড়া",24.3278,89.5182,"Ullapara"]]],["পাবনা",23.9985,89.2336,"Pabna",[["সুজানগর",23.8978,89.514,"Sujanagar"],["ঈশ্বরদী",24.0802,89.0943,"Ishwardi"],["ভাঙ্গুড়া",24.2389,89.3964,"Bhangura"],["পাবনা সদর",23.9949,89.2811,"Pabna Sadar"],["বেড়া",23.9425,89.6572,"Bera"],["আটঘরিয়া",24.1074,89.2827,"Atgharia"],["চাটমোহর",24.2241,89.3032,"Chatmohar"],["সাঁথিয়া",24.0434,89.5159,"Santhia"],["ফরিদপুর",24.1581,89.4495,"Faridpur"]]],["বগুড়া",24.8465,89.3778,"Bogura",[["কাহালু",24.8325,89.2514,"Kahaloo"],["বগুড়া সদর",24.8954,89.3561,"Bogura Sadar"],["সারিয়াকান্দি",24.8789,89.6166,"Sariakandi"],["শাজাহানপুর",24.7602,89.3756,"Shajahanpur"],["দুপচাচিঁয়া",24.8824,89.1398,"Dupchachia"],["আদমদিঘি",24.8001,89.0597,"Adamdighi"],["নন্দিগ্রাম",24.6812,89.2272,"Nandigram"],["সোনাতলা",24.9974,89.5142,"Sonatala"],["ধুনট",24.6826,89.5502,"Dhunat"],["গাবতলী",24.8872,89.4648,"Gabtali"],["শেরপুর",24.6287,89.4226,"Sherpur"],["শিবগঞ্জ",25.0168,89.3065,"Shibganj"]]],["রাজশাহী",24.3723,88.5631,"Rajshahi",[["পবা",24.3381,88.5907,"Paba"],["দুর্গাপুর",24.4683,88.7609,"Durgapur"],["মোহনপুর",24.5548,88.6408,"Mohanpur"],["চারঘাট",24.3012,88.7751,"Charghat"],["পুঠিয়া",24.4115,88.8274,"Puthia"],["বাঘা",24.2059,88.834,"Bagha"],["গোদাগাড়ী",24.4831,88.4149,"Godagari"],["তানোর",24.6199,88.5309,"Tanore"],["বাগমারা",24.5936,88.8092,"Bagmara"]]],["নাটোর",24.4206,89.0003,"Natore",[["নাটোর সদর",24.3971,88.99,"Natore Sadar"],["সিংড়া",24.5244,89.1843,"Singra"],["বড়াইগ্রাম",24.2732,89.15,"Baraigram"],["বাগাতিপাড়া",24.3133,88.9479,"Bagatipara"],["লালপুর",24.1998,88.9857,"Lalpur"],["গুরুদাসপুর",24.3737,89.2054,"Gurudaspur"],["নলডাঙ্গা",24.506,88.9756,"Naldanga"]]],["জয়পুরহাট",25.0964,89.04,"Joypurhat",[["আক্কেলপুর",24.9335,89.042,"Akkelpur"],["কালাই",25.0781,89.1988,"Kalai"],["ক্ষেতলাল",25.0234,89.1177,"Khetlal"],["পাঁচবিবি",25.205,89.0719,"Panchbibi"],["জয়পুরহাট সদর",25.1077,89.0215,"Joypurhat Sadar"]]],["চাঁপাইনবাবগঞ্জ",24.5965,88.2775,"Chapainababganj",[["চাঁপাইনবাবগঞ্জ সদর",24.5653,88.2581,"Chapainawabganj Sadar"],["গোমস্তাপুর",24.8586,88.3554,"Gomastapur"],["নাচোল",24.7271,88.3963,"Nachole"],["ভোলাহাট",24.8972,88.2095,"Bholahat"],["শিবগঞ্জ",24.705,88.1549,"Shibganj"]]],["নওগাঁ",24.8326,88.9249,"Naogaon",[["মহাদেবপুর",24.9218,88.7637,"Mahadebpur"],["বদলগাছী",24.9675,88.9425,"Badalgachhi"],["পত্নিতলা",25.0775,88.7146,"Patnitala"],["ধামইরহাট",25.1305,88.8242,"Dhamoirhat"],["নিয়ামতপুর",24.8305,88.5502,"Niamatpur"],["মান্দা",24.7463,88.712,"Manda"],["আত্রাই",24.6248,88.9891,"Atrai"],["রাণীনগর",24.7117,89.0201,"Raninagar"],["নওগাঁ সদর",24.812,88.898,"Naogaon Sadar"],["পোরশা",24.995,88.5174,"Porsha"],["সাপাহার",25.1194,88.5307,"Sapahar"]]]]],["বরিশাল","Barishal",[["ঝালকাঠি",22.6423,90.2004,"Jhalokati",[["ঝালকাঠি সদর",22.6798,90.1928,"Jhalokathi Sadar"],["কাঠালিয়া",22.4194,90.1021,"Kanthalia"],["নলছিটি",22.601,90.2715,"Nalchhity"],["রাজাপুর",22.5497,90.1309,"Rajapur"]]],["পটুয়াখালী",22.3596,90.3299,"Patuakhali",[["বাউফল",22.4373,90.5465,"Bauphal"],["পটুয়াখালী সদর",22.3345,90.3293,"Patuakhali Sadar"],["দুমকি",22.4483,90.3731,"Dumki"],["দশমিনা",22.2508,90.5543,"Dashmina"],["কলাপাড়া",21.9337,90.2217,"Kalapara"],["মির্জাগঞ্জ",22.3555,90.2174,"Mirzaganj"],["গলাচিপা",22.1478,90.4605,"Galachipa"],["রাঙ্গাবালী",21.9316,90.4305,"Rangabali"]]],["পিরোজপুর",22.5781,89.9984,"Pirojpur",[["পিরোজপুর সদর",22.6092,89.9793,"Pirojpur Sadar"],["নাজিরপুর",22.7699,89.9748,"Nazirpur"],["কাউখালী",22.6063,90.0573,"Kawkhali"],["ইন্দুরকানী",22.4662,89.9652,"Indurkani"],["ভান্ডারিয়া",22.4518,90.0197,"Bhandaria"],["মঠবাড়ীয়া",22.2829,89.9493,"Mathbaria"],["নেছারাবাদ",22.7214,90.0856,"Nesarabad (Swarupkathi)"]]],["বরিশাল",22.7004,90.3732,"Barishal",[["বরিশাল সদর",22.7148,90.4096,"Barishal Sadar (Kotwali)"],["বাকেরগঞ্জ",22.5548,90.3901,"Bakerganj"],["বাবুগঞ্জ",22.8246,90.3127,"Babuganj"],["উজিরপুর",22.8657,90.165,"Ujirpur"],["বানারীপাড়া",22.8112,90.1292,"Banaripara"],["গৌরনদী",22.9698,90.2429,"Gaurnadi"],["আগৈলঝাড়া",22.9676,90.1405,"Agailjhara"],["মেহেন্দিগঞ্জ",22.816,90.519,"Mehendiganj"],["মুলাদী",22.9551,90.376,"Muladi"],["হিজলা",22.9628,90.5518,"Hijla"]]],["ভোলা",22.6859,90.6482,"Bhola",[["ভোলা সদর",22.7072,90.6305,"Bhola Sadar"],["বোরহান উদ্দিন",22.4854,90.7154,"Borhanuddin"],["চরফ্যাশন",22.0449,90.7246,"Charfasson"],["দৌলতখান",22.6421,90.7455,"Daulatkhan"],["মনপুরা",22.2222,90.9431,"Monpura"],["তজুমদ্দিন",22.4525,90.8598,"Tazumuddin"],["লালমোহন",22.3023,90.7714,"Lalmohan"]]],["বরগুনা",22.1592,90.1256,"Barguna",[["আমতলী",22.1465,90.27,"Amtali"],["বরগুনা সদর",22.1269,90.1017,"Barguna Sadar"],["বেতাগী",22.3482,90.1494,"Betagi"],["বামনা",22.2723,90.0573,"Bamna"],["পাথরঘাটা",22.0897,89.9594,"Patharghata"],["তালতলি",21.9676,90.1006,"Taltali"]]]]],["সিলেট","Sylhet",[["সিলেট",24.8898,91.8698,"Sylhet",[["বালাগঞ্জ",24.6887,91.8299,"Balaganj"],["বিয়ানীবাজার",24.8493,92.1596,"Beanibazar"],["বিশ্বনাথ",24.8347,91.7281,"Bishwanath"],["কোম্পানীগঞ্জ",25.0799,91.7731,"Companiganj"],["ফেঞ্চুগঞ্জ",24.6936,91.963,"Fenchuganj"],["গোলাপগঞ্জ",24.8105,92.0184,"Golapganj"],["গোয়াইনঘাট",25.0815,91.959,"Gowainghat"],["জৈন্তাপুর",25.058,92.1045,"Jaintapur"],["কানাইঘাট",24.9932,92.2191,"Kanaighat"],["সিলেট সদর",24.9443,91.8459,"Sylhet Sadar"],["জকিগঞ্জ",24.9253,92.3679,"Zakiganj"],["দক্ষিণ সুরমা",24.8171,91.8771,"Dakkhin Surma"],["ওসমানী নগর",24.7034,91.7319,"Osmaninagar"]]],["মৌলভীবাজার",24.4829,91.7774,"Moulvibazar",[["বড়লেখা",24.7085,92.1764,"Baralekha"],["কমলগঞ্জ",24.3169,91.8602,"Kamalganj"],["কুলাউড়া",24.49,92.0151,"Kulaura"],["মৌলভীবাজার সদর",24.4994,91.7132,"Moulvibazar Sadar"],["রাজনগর",24.5652,91.8635,"Rajnagar"],["শ্রীমঙ্গল",24.3022,91.699,"Sreemangal"],["জুড়ী",24.5539,92.1452,"Juri"]]],["হবিগঞ্জ",24.3749,91.4155,"Habiganj",[["নবীগঞ্জ",24.5707,91.5482,"Nabiganj"],["বাহুবল",24.3614,91.5446,"Bahubal"],["আজমিরীগঞ্জ",24.5535,91.2814,"Ajmiriganj"],["বানিয়াচং",24.4988,91.3669,"Baniachong"],["লাখাই",24.2985,91.2609,"Lakhai"],["চুনারুঘাট",24.18,91.5158,"Chunarughat"],["হবিগঞ্জ সদর",24.3509,91.4158,"Habiganj Sadar"],["মাধবপুর",24.1204,91.3374,"Madhabpur"],["শায়েস্তাগঞ্জ",24.275,91.4068,"Shayestaganj"]]],["সুনামগঞ্জ",25.0658,91.395,"Sunamganj",[["সুনামগঞ্জ সদর",25.0539,91.4,"Sunamganj Sadar"],["শান্তিগঞ্জ",24.9124,91.4078,"Shantiganj"],["বিশ্বম্ভরপুর",25.1089,91.3152,"Bishwambharpur"],["ছাতক",24.9489,91.6145,"Chhatak"],["জগন্নাথপুর",24.7502,91.5567,"Jagannathpur"],["দোয়ারাবাজার",25.0716,91.5612,"Dowarabazar"],["তাহিরপুর",25.129,91.1637,"Tahirpur"],["ধর্মপাশা",24.9443,91.0638,"Dharmapasha"],["জামালগঞ্জ",24.9559,91.2033,"Jamalganj"],["শাল্লা",24.6875,91.2589,"Shalla"],["দিরাই",24.7874,91.3361,"Derai"],["মধ্যনগর",25.0902,91.0133,"Madhyanagar"]]]]],["রংপুর","Rangpur",[["পঞ্চগড়",26.3411,88.5542,"Panchagarh",[["পঞ্চগড় সদর",26.3648,88.5911,"Panchagarh Sadar"],["দেবীগঞ্জ",26.127,88.7174,"Debiganj"],["বোদা",26.235,88.6188,"Boda"],["আটোয়ারী",26.2508,88.4246,"Atowari"],["তেতুলিয়া",26.5125,88.4306,"Tentulia"]]],["দিনাজপুর",25.6217,88.6355,"Dinajpur",[["নবাবগঞ্জ",25.4209,89.0906,"Nababganj"],["বীরগঞ্জ",25.9294,88.6258,"Birganj"],["ঘোড়াঘাট",25.2873,89.2148,"Ghoraghat"],["বিরামপুর",25.3799,88.9634,"Birampur"],["পার্বতীপুর",25.6198,88.923,"Parbatipur"],["বোচাগঞ্জ",25.7862,88.4533,"Bochaganj"],["কাহারোল",25.8025,88.5985,"Kaharole"],["ফুলবাড়ী",25.4714,88.9007,"Fulbari"],["দিনাজপুর সদর",25.6082,88.6757,"Dinajpur Sadar"],["হাকিমপুর",25.2928,89.0612,"Hakimpur"],["খানসামা",25.8717,88.7646,"Khansama"],["বিরল",25.6469,88.5472,"Birol"],["চিরিরবন্দর",25.6667,88.7833,"Chirirbandar"]]],["লালমনিরহাট",25.9165,89.4532,"Lalmonirhat",[["লালমনিরহাট সদর",25.8787,89.4534,"Lalmonirhat Sadar"],["কালীগঞ্জ",25.9856,89.2417,"Kaliganj"],["হাতীবান্ধা",26.1203,89.1436,"Hatibandha"],["পাটগ্রাম",26.3434,89.0195,"Patgram"],["আদিতমারী",25.943,89.3682,"Aditmari"]]],["নীলফামারী",25.9318,88.856,"Nilphamari",[["সৈয়দপুর",25.8037,88.9205,"Saidpur"],["ডোমার",26.1596,88.8254,"Domar"],["ডিমলা",26.1731,88.9739,"Dimla"],["জলঢাকা",26.0312,88.9936,"Jaldhaka"],["কিশোরগঞ্জ",25.898,89.0331,"Kishoreganj"],["নীলফামারী সদর",25.942,88.8547,"Nilphamari Sadar"]]],["গাইবান্ধা",25.3288,89.5281,"Gaibandha",[["সাদুল্লাপুর",25.3949,89.4257,"Sadullapur"],["গাইবান্ধা সদর",25.35,89.5656,"Gaibandha Sadar"],["পলাশবাড়ী",25.2651,89.3918,"Palashbari"],["সাঘাটা",25.1252,89.5635,"Saghata"],["গোবিন্দগঞ্জ",25.1577,89.3697,"Gobindaganj"],["সুন্দরগঞ্জ",25.5102,89.5618,"Sundarganj"],["ফুলছড়ি",25.2538,89.6533,"Fulchhari"]]],["ঠাকুরগাঁও",26.0337,88.4617,"Thakurgaon",[["ঠাকুরগাঁও সদর",26.0717,88.4638,"Thakurgaon Sadar"],["পীরগঞ্জ",25.8425,88.3679,"Pirganj"],["রাণীশংকৈল",25.9408,88.2459,"Ranishankail"],["হরিপুর",25.8788,88.1545,"Haripur"],["বালিয়াডাঙ্গী",26.1082,88.2635,"Baliadangi"]]],["রংপুর",25.7558,89.2445,"Rangpur",[["রংপুর সদর",25.7512,89.1506,"Rangpur Sadar"],["গংগাচড়া",25.8802,89.201,"Gangachara"],["তারাগঞ্জ",25.7834,89.0333,"Taraganj"],["বদরগঞ্জ",25.6678,89.0549,"Badarganj"],["মিঠাপুকুর",25.5721,89.2609,"Mithapukur"],["পীরগঞ্জ",25.4258,89.2747,"Pirganj"],["কাউনিয়া",25.7664,89.3937,"Kaunia"],["পীরগাছা",25.665,89.4223,"Pirgachha"]]],["কুড়িগ্রাম",25.8054,89.6362,"Kurigram",[["কুড়িগ্রাম সদর",25.8273,89.6915,"Kurigram Sadar"],["নাগেশ্বরী",25.9599,89.7395,"Nageshwari"],["ভুরুঙ্গামারী",26.1155,89.6934,"Bhurungamari"],["ফুলবাড়ী",25.9477,89.5717,"Phulbari"],["রাজারহাট",25.7874,89.5416,"Rajarhat"],["উলিপুর",25.6897,89.6687,"Ulipur"],["চিলমারী",25.5639,89.7182,"Chilmari"],["রৌমারী",25.5931,89.8281,"Roumari"],["চর রাজিবপুর",25.4443,89.7642,"Rajibpur"]]]]],["ময়মনসিংহ","Mymensingh",[["শেরপুর",25.0205,90.0153,"Sherpur",[["শেরপুর সদর",24.9908,90.0216,"Sherpur Sadar"],["নালিতাবাড়ী",25.1173,90.1844,"Nalitabari"],["শ্রীবরদী",25.1648,89.9571,"Sreebardi"],["নকলা",24.958,90.1848,"Nakla"],["ঝিনাইগাতী",25.1824,90.0541,"Jhenaigati"]]],["ময়মনসিংহ",24.7466,90.4072,"Mymensingh",[["ফুলবাড়ীয়া",24.5868,90.2562,"Fulbaria"],["ত্রিশাল",24.5637,90.4104,"Trishal"],["ভালুকা",24.3816,90.3539,"Bhaluka"],["মুক্তাগাছা",24.7443,90.2055,"Muktagachha"],["ময়মনসিংহ সদর",24.8461,90.2642,"Mymensingh Sadar"],["ধোবাউড়া",25.1012,90.5256,"Dhobaura"],["ফুলপুর",24.9529,90.3529,"Fulpur"],["হালুয়াঘাট",25.0841,90.3521,"Haluaghat"],["গৌরীপুর",24.7565,90.5861,"Gouripur"],["গফরগাঁও",24.3937,90.5499,"Gafargaon"],["ঈশ্বরগঞ্জ",24.6448,90.5995,"Ishwarganj"],["নান্দাইল",24.5495,90.6768,"Nandail"],["তারাকান্দা",24.8641,90.4634,"Tarakanda"]]],["জামালপুর",24.9375,89.9378,"Jamalpur",[["জামালপুর সদর",24.8428,90.0152,"Jamalpur Sadar"],["মেলান্দহ",24.956,89.828,"Melandaha"],["ইসলামপুর",25.0756,89.7631,"Islampur"],["দেওয়ানগঞ্জ",25.268,89.7663,"Dewanganj"],["সরিষাবাড়ী",24.7216,89.8306,"Sarishabari"],["মাদারগঞ্জ",24.8851,89.7418,"Madarganj"],["বকশীগঞ্জ",25.2144,89.8522,"Bakshiganj"]]],["নেত্রকোণা",24.871,90.7279,"Netrakona",[["বারহাট্টা",24.9223,90.8851,"Barhatta"],["দুর্গাপুর",25.0891,90.6833,"Durgapur"],["কেন্দুয়া",24.678,90.8022,"Kendua"],["আটপাড়া",24.794,90.8771,"Atpara"],["মদন",24.6783,90.967,"Madan"],["খালিয়াজুরী",24.705,91.1218,"Khaliajuri"],["কলমাকান্দা",25.0776,90.8576,"Kalmakanda"],["মোহনগঞ্জ",24.8279,91.0234,"Mohanganj"],["পূর্বধলা",24.934,90.6029,"Purbadhala"],["নেত্রকোণা সদর",24.8872,90.7381,"Netrakona Sadar"]]]]]];
        /* saved place — from GPS or picked by hand (this device only,
           never sent anywhere). Older saves hold only lat/lng = GPS. */
        var LOC_KEY = "porar-focus-obosthan";
        var LOC_ASKED_KEY = "porar-focus-obosthan-jiggasa";
        var savedCoords = null;
        try {
          var parsedCoords = JSON.parse(localStorage.getItem(LOC_KEY) || "null");
          if (parsedCoords &&
              isFinite(parsedCoords.lat) && isFinite(parsedCoords.lng) &&
              Math.abs(parsedCoords.lat) <= 90 && Math.abs(parsedCoords.lng) <= 180) {
            savedCoords = {
              lat: parsedCoords.lat, lng: parsedCoords.lng,
              name: typeof parsedCoords.name === "string" && parsedCoords.name
                ? parsedCoords.name : "তোমার অবস্থান",
              placeKey: PLACES[parsedCoords.placeKey] ? parsedCoords.placeKey : null,
              source: parsedCoords.source === "manual" ? "manual" : "gps",
              division: parsedCoords.division || null,
              district: parsedCoords.district || null,
              upazila: parsedCoords.upazila || null,
              tz: typeof parsedCoords.tz === "string" && parsedCoords.tz
                ? parsedCoords.tz : null
            };
          }
        } catch (e) {}
        function myPlace() {
          return {
            name: savedCoords.name, lat: savedCoords.lat,
            lng: savedCoords.lng, tz: savedCoords.tz || undefined
          };
        }
        /* Remember a place (GPS fix or hand-picked) and use it for the sun. */
        function savePlace(place) {
          savedCoords = place;
          try {
            localStorage.setItem(LOC_KEY, JSON.stringify({
              lat: place.lat, lng: place.lng, name: place.name,
              placeKey: place.placeKey || null, source: place.source,
              division: place.division || null,
              district: place.district || null,
              upazila: place.upazila || null,
              tz: place.tz || null, at: Date.now()
            }));
          } catch (e) {}
          markLocationSetupDone();
          sunPlace = myPlace();
          updatePlaceSelect();
          renderSun();
        }
        function saveManualPlace(key) {
          var p = PLACES[key] || PLACES.shahbag;
          savePlace({
            lat: p.lat, lng: p.lng, name: p.name,
            placeKey: PLACES[key] ? key : "shahbag",
            source: "manual", tz: p.tz
          });
          return p;
        }
        /* A hand-picked বিভাগ/জেলা/উপজেলা: upazila coordinates when one
           is chosen, otherwise the district's — either is plenty for
           sunrise/sunset. The label reads ‘শ্যামনগর, সাতক্ষীরা’. */
        function saveGeoPlace(division, district, upazila) {
          var label = upazila ? upazila[0] + ", " + district[0] : district[0];
          savePlace({
            lat: upazila ? upazila[1] : district[1],
            lng: upazila ? upazila[2] : district[2],
            name: label, placeKey: null, source: "manual",
            division: division[0], district: district[0],
            upazila: upazila ? upazila[0] : null, tz: "Asia/Dhaka"
          });
          return label;
        }
        var sunPlace = savedCoords ? myPlace() : PLACES.shahbag;
        function locationSetupDone() {
          try { return localStorage.getItem(LOC_ASKED_KEY) === "done"; } catch (e) { return false; }
        }
        function markLocationSetupDone() {
          try { localStorage.setItem(LOC_ASKED_KEY, "done"); } catch (e) {}
        }
        function needsLocationSetup() { return !savedCoords && !locationSetupDone(); }
        function sunTimes(date, lat, lng) {
          var rad = Math.PI / 180, dayMs = 86400000, J1970 = 2440588, J2000 = 2451545;
          var d = date.valueOf() / dayMs - 0.5 + J1970 - J2000;
          var lw = rad * -lng, phi = rad * lat;
          var n = Math.round(d - 0.0009 - lw / (2 * Math.PI));
          var ds = 0.0009 + lw / (2 * Math.PI) + n;
          var M = rad * (357.5291 + 0.98560028 * ds);
          var C = rad * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M));
          var L = M + C + rad * 102.9372 + Math.PI;
          var dec = Math.asin(Math.sin(L) * Math.sin(rad * 23.4397));
          var Jnoon = J2000 + ds + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L);
          var cosH = (Math.sin(rad * -0.833) - Math.sin(phi) * Math.sin(dec)) /
                     (Math.cos(phi) * Math.cos(dec));
          var w = Math.acos(Math.min(1, Math.max(-1, cosH)));
          var a = 0.0009 + (w + lw) / (2 * Math.PI) + n;
          var Jset = J2000 + a + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L);
          var Jrise = Jnoon - (Jset - Jnoon);
          return {
            sunrise: new Date((Jrise + 0.5 - J1970) * dayMs),
            sunset: new Date((Jset + 0.5 - J1970) * dayMs)
          };
        }
        function fmtSunTime(date, tz) {
          var h, m;
          if (tz) {
            var parts = new Intl.DateTimeFormat("en-GB", {
              timeZone: tz, hour: "2-digit", minute: "2-digit", hourCycle: "h23"
            }).formatToParts(date);
            var get = function (t) {
              var part = parts.filter(function (x) { return x.type === t; })[0];
              return part ? parseInt(part.value, 10) : 0;
            };
            h = get("hour") % 24; m = get("minute");
          } else {
            h = date.getHours(); m = date.getMinutes();
          }
          var period = h < 5 ? "রাত" : h < 12 ? "সকাল" : h < 16 ? "দুপুর" : h < 19 ? "বিকেল" : "সন্ধ্যা";
          var h12 = h % 12; if (h12 === 0) h12 = 12;
          return period + " " + bn(h12) + ":" + bn(pad(m));
        }
        function renderSun() {
          var t = sunTimes(new Date(), sunPlace.lat, sunPlace.lng);
          $("sunriseTime").textContent = fmtSunTime(t.sunrise, sunPlace.tz);
          $("sunsetTime").textContent = fmtSunTime(t.sunset, sunPlace.tz);
          $("sunPlace").textContent = "(" + sunPlace.name + " অনুযায়ী)";
        }
        /* ---------- hand picker: বিভাগ → জেলা → উপজেলা, searchable ---------- */
        function normBn(t) {
          return String(t || "").toLowerCase()
            .replace(/য়/g, "য়").replace(/ড়/g, "ড়").replace(/ঢ়/g, "ঢ়")
            .replace(/[\u200c\u200d\s]/g, "");
        }
        function fillSelect(sel, labels, keep) {
          sel.innerHTML = "";
          labels.forEach(function (label, i) {
            var o = document.createElement("option");
            o.value = String(i); o.textContent = label;
            sel.appendChild(o);
          });
          sel.value = String(Math.min(keep || 0, labels.length - 1));
        }
        function chosenGeo() {
          var division = BD_GEO[+$("divisionSelect").value] || BD_GEO[0];
          var district = division[2][+$("districtSelect").value] || division[2][0];
          var upaIdx = +$("upazilaSelect").value;
          var upazila = upaIdx > 0 ? district[4][upaIdx - 1] : null;
          return { division: division, district: district, upazila: upazila };
        }
        function showChosenGeo() {
          var g = chosenGeo();
          $("geoChosen").textContent = "বেছে নিয়েছো: " +
            (g.upazila ? g.upazila[0] + ", " : "") + g.district[0] +
            " (" + g.division[0] + " বিভাগ)";
        }
        function fillDistricts(keepDistrict, keepUpazila) {
          var division = BD_GEO[+$("divisionSelect").value] || BD_GEO[0];
          fillSelect($("districtSelect"),
            division[2].map(function (d) { return d[0]; }), keepDistrict);
          fillUpazilas(keepUpazila);
        }
        function fillUpazilas(keep) {
          var g = chosenGeoNoUpa();
          fillSelect($("upazilaSelect"),
            ["পুরো জেলা (" + g.district[0] + ")"].concat(
              g.district[4].map(function (u) { return u[0]; })), keep);
          showChosenGeo();
        }
        function chosenGeoNoUpa() {
          var division = BD_GEO[+$("divisionSelect").value] || BD_GEO[0];
          var district = division[2][+$("districtSelect").value] || division[2][0];
          return { division: division, district: district };
        }
        function setCascade(divIdx, distIdx, upaIdx) {
          $("divisionSelect").value = String(divIdx);
          fillDistricts(distIdx, upaIdx);
        }
        fillSelect($("divisionSelect"),
          BD_GEO.map(function (d) { return d[0] + " বিভাগ"; }), 0);
        fillDistricts(0, 0);
        $("divisionSelect").addEventListener("change", function () { fillDistricts(0, 0); });
        $("districtSelect").addEventListener("change", function () { fillUpazilas(0); });
        $("upazilaSelect").addEventListener("change", showChosenGeo);

        /* Type-to-search across every upazila and district (Bangla or
           English name); tapping a hit fills the three boxes. */
        var geoIndex = [];
        BD_GEO.forEach(function (division, di) {
          division[2].forEach(function (district, dj) {
            geoIndex.push({ div: di, dist: dj, upa: 0,
              label: district[0], sub: division[0] + " বিভাগ",
              keys: normBn(district[0]) + "|" + normBn(district[3]) });
            district[4].forEach(function (upazila, uk) {
              geoIndex.push({ div: di, dist: dj, upa: uk + 1,
                label: upazila[0],
                sub: district[0] + ", " + division[0] + " বিভাগ",
                keys: normBn(upazila[0]) + "|" + normBn(upazila[3]) });
            });
          });
        });
        $("placeSearch").addEventListener("input", function () {
          var q = normBn(this.value);
          var box = $("placeResults");
          box.innerHTML = "";
          if (q.length < 2) return;
          var hits = geoIndex.filter(function (h) {
            return h.keys.indexOf(q) !== -1;
          }).sort(function (a, b) {
            var as = a.keys.indexOf(q) === 0 ? 0 : 1;
            var bs = b.keys.indexOf(q) === 0 ? 0 : 1;
            return as - bs;
          }).slice(0, 12);
          if (!hits.length) {
            var p = document.createElement("p");
            p.className = "no-hit";
            p.textContent = "এই নামে জায়গা পাওয়া গেল না — বানানটা দেখে আবার লিখো, অথবা নিচের ঘরগুলো থেকে বেছে নাও।";
            box.appendChild(p);
            return;
          }
          hits.forEach(function (h) {
            var btn = document.createElement("button");
            btn.type = "button";
            btn.setAttribute("role", "option");
            btn.textContent = h.label + " ";
            var span = document.createElement("span");
            span.textContent = "— " + h.sub;
            btn.appendChild(span);
            btn.addEventListener("click", function () {
              setCascade(h.div, h.dist, h.upa);
              box.innerHTML = "";
              $("placeSearch").value = "";
              showChosenGeo();
            });
            box.appendChild(btn);
          });
        });

        /* Point the picker at the saved place, when it has labels. */
        function updatePlaceSelect() {
          if (!savedCoords || !savedCoords.district) return;
          for (var di = 0; di < BD_GEO.length; di++) {
            var districts = BD_GEO[di][2];
            for (var dj = 0; dj < districts.length; dj++) {
              if (districts[dj][0] !== savedCoords.district) continue;
              if (savedCoords.division && BD_GEO[di][0] !== savedCoords.division) continue;
              var upaIdx = 0;
              if (savedCoords.upazila) {
                districts[dj][4].forEach(function (u, uk) {
                  if (u[0] === savedCoords.upazila) upaIdx = uk + 1;
                });
              }
              setCascade(di, dj, upaIdx);
              return;
            }
          }
        }
        updatePlaceSelect();

        /* Why a fix failed, in plain words, with what to do next.
           Code 1 = permission denied (also what an app webview/iframe
           without location permission reports), 2 = position
           unavailable, 3 = timed out, 0 = no geolocation at all. */
        function locationErrorMessage(err) {
          var code = err && err.code;
          if (code === 1) {
            return "অবস্থানের অনুমতি পাওয়া গেল না। ফোনের সেটিংসে গিয়ে এই ব্রাউজার বা অ্যাপের জন্য Location (অবস্থান) অনুমতি চালু করে আবার ‘আমার অবস্থান নাও’ চাপো। অনুমতি দিতে না চাইলে নিচ থেকে নিজের জায়গাটা বেছে বসিয়ে দাও — ওতেই সূর্যের সময় ঠিক আসবে।";
          }
          if (code === 3) {
            return "অবস্থান খুঁজতে বেশি সময় লেগে গেল। ফোনের Location/GPS চালু করে জানালার কাছে বা একটু বাইরে গিয়ে আবার চেষ্টা করো। না হলে নিচ থেকে নিজের জায়গাটা বেছে বসিয়ে দাও।";
          }
          if (code === 2) {
            return "অবস্থান পাওয়া গেল না। ফোনের Location/GPS চালু আছে কিনা দেখো, জানালার কাছে বা একটু বাইরে গিয়ে আবার চেষ্টা করো। না হলে নিচ থেকে নিজের জায়গাটা বেছে বসিয়ে দাও।";
          }
          return "এই ব্রাউজার বা অ্যাপে অবস্থান নেওয়ার ব্যবস্থা নেই। চিন্তা নেই — নিচ থেকে নিজের জায়গাটা বেছে বসিয়ে দিলেই সূর্যের সময় ওই জায়গা অনুযায়ী আসবে।";
        }

        /* Ask the browser for the location — only ever from a tap, and the
           coordinates stay in this device's local storage. Two tries:
           first a fast, low-accuracy fix that may reuse a recent one,
           then (unless permission was refused) a high-accuracy retry.
           Indoors and in webviews a single short try often fails. */
        function requestLocation(onOk, onFail, onStatus) {
          if (!navigator.geolocation) { onFail({ code: 0 }); return; }
          function got(pos) {
            savePlace({
              lat: pos.coords.latitude, lng: pos.coords.longitude,
              name: "তোমার অবস্থান", placeKey: null, source: "gps", tz: null
            });
            onOk();
          }
          navigator.geolocation.getCurrentPosition(got, function (err) {
            if (err && err.code === 1) { onFail(err); return; }
            if (onStatus) {
              onStatus("প্রথমবারে পাওয়া গেল না — আরেকবার ভালো করে খুঁজছি… ফোনের Location/GPS চালু থাকলে জানালার কাছে গেলে তাড়াতাড়ি পাবে।");
            }
            navigator.geolocation.getCurrentPosition(got, function (err2) {
              onFail(err2);
            }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
          }, { enableHighAccuracy: false, timeout: 20000, maximumAge: 600000 });
        }

        /* ‘অবস্থান বদলাও’ opens the same box as first run: GPS retry
           on top, hand-picked place below — never a dead end. */
        function refreshLocation() { openLocationModal(null); }
        $("geoBtn").addEventListener("click", refreshLocation);
        $("locationBtn").addEventListener("click", refreshLocation);

        /* ---------- first-run location step (right after the name) ---------- */
        var locationStepNext = null;
        function openLocationModal(next) {
          locationStepNext = next || null;
          $("locationStatus").textContent = savedCoords
            ? "এখন সূর্যের সময় " + savedCoords.name + " অনুযায়ী দেখাচ্ছে। বদলাতে চাইলে GPS দিয়ে আবার নাও, অথবা নিচ থেকে জায়গা বেছে বসাও।"
            : "";
          $("locationTake").disabled = false;
          $("locationTake").textContent = "আমার অবস্থান নাও";
          $("locationSkip").textContent = savedCoords
            ? "আগেরটাই থাকুক"
            : "এখন থাক, শাহবাগ অনুযায়ী চলুক";
          updatePlaceSelect();
          $("locationModal").classList.add("open");
          setTimeout(function () { $("locationTake").focus(); }, 60);
        }
        function finishLocationStep() {
          markLocationSetupDone();
          $("locationModal").classList.remove("open");
          var next = locationStepNext;
          locationStepNext = null;
          if (next) next();
        }
        $("locationTake").addEventListener("click", function () {
          var btn = this;
          btn.disabled = true;
          btn.textContent = "খুঁজছি…";
          $("locationStatus").textContent =
            "অবস্থান খুঁজছি… ব্রাউজার অনুমতি চাইলে দিয়ে দাও। একটু সময় লাগতে পারে — এই বাক্সটা খোলা রাখো।";
          requestLocation(function () {
            toast("তোমার অবস্থান মনে রাখা হয়েছে — সূর্যোদয়-সূর্যাস্ত এখন তোমার অবস্থান অনুযায়ী দেখাবে।");
            finishLocationStep();
          }, function (err) {
            btn.disabled = false;
            btn.textContent = "আবার চেষ্টা করো";
            $("locationStatus").textContent = locationErrorMessage(err) +
              (savedCoords
                ? " ততক্ষণ সূর্যের সময় " + savedCoords.name + " অনুযায়ীই থাকল।"
                : " ততক্ষণ সূর্যের সময় শাহবাগ, ঢাকা অনুযায়ী থাকল।");
            $("locationSkip").textContent = savedCoords
              ? "ঠিক আছে, আগেরটাই থাকুক"
              : "ঠিক আছে, শাহবাগ অনুযায়ী চলুক";
          }, function (msg) {
            $("locationStatus").textContent = msg;
          });
        });
        /* Hand-picked place: always works, GPS or no GPS. */
        $("manualPlaceSet").addEventListener("click", function () {
          var g = chosenGeo();
          var label = saveGeoPlace(g.division, g.district, g.upazila);
          toast("জায়গা বসানো হয়েছে — সূর্যোদয়-সূর্যাস্ত এখন " + label + " অনুযায়ী দেখাবে।");
          finishLocationStep();
        });
        $("shahbagPreset").addEventListener("click", function () {
          var p = saveManualPlace("shahbag");
          toast("জায়গা বসানো হয়েছে — সূর্যোদয়-সূর্যাস্ত এখন " + p.name + " অনুযায়ী দেখাবে।");
          finishLocationStep();
        });
        $("locationSkip").addEventListener("click", function () {
          toast(savedCoords
            ? "ঠিক আছে — সূর্যের সময় " + savedCoords.name + " অনুযায়ীই দেখাব। পরে ‘অবস্থান বদলাও’ চেপে বদলাতে পারবে।"
            : "ঠিক আছে — সূর্যের সময় শাহবাগ, ঢাকা অনুযায়ী দেখাব। পরে ‘অবস্থান বদলাও’ চেপে বদলাতে পারবে।");
          finishLocationStep();
        });
        $("locationClose").addEventListener("click", finishLocationStep);
        $("locationModal").addEventListener("click", function (e) {
          if (e.target === this) finishLocationStep();
        });

        /* ---------- morning greeting popup (once a day) ---------- */
        var GREET_KEY = "porar-focus-sokal-barota";
        function todayKey() {
          var n = new Date();
          return n.getFullYear() + "-" + pad(n.getMonth() + 1) + "-" + pad(n.getDate());
        }
        function fillMorning() {
          var now = new Date();
          applyName();
          try {
            $("factGregorian").textContent = new Intl.DateTimeFormat("bn-BD", {
              weekday: "long", day: "numeric", month: "long", year: "numeric"
            }).format(now);
          } catch (e) { $("factGregorian").textContent = ""; }
          $("factBengali").textContent = bengaliDate(now);
          $("factHijri").textContent = hijriDate(now);
          $("factGoal").textContent = bn($("goalSelect").value) + " ঘণ্টা পড়া";
          renderSun();
        }
        function openMorning() {
          fillMorning();
          $("morningModal").classList.add("open");
          setTimeout(function () { $("morningPlan").focus(); }, 60);
        }
        function closeMorning(markShown) {
          $("morningModal").classList.remove("open");
          if (markShown) {
            try { localStorage.setItem(GREET_KEY, todayKey()); } catch (e) {}
          }
        }
        $("morningBtn").addEventListener("click", openMorning);
        $("morningClose").addEventListener("click", function () { closeMorning(true); });
        $("morningLater").addEventListener("click", function () {
          closeMorning(true);
          toast("ঠিক আছে, রুটিনটা পরে সাজিয়ে নিও। ভালো করে পড়ো, " + displayName() + "।");
        });
        $("morningSave").addEventListener("click", function () {
          var lines = $("morningPlan").value.split("\n")
            .map(function (l) { return l.trim(); })
            .filter(function (l) { return l.length > 0; });
          lines.forEach(function (line) {
            var m = line.match(/^([0-9]{1,2}:[0-9]{2})\s*[-–—:]?\s*(.+)$/);
            if (m) state.plan.push({ time: pad(parseInt(m[1], 10)) + m[1].slice(m[1].indexOf(":")), task: m[2], done: false });
            else state.plan.push({ time: "", task: line, done: false });
          });
          state.plan.sort(function (a, b) { return (a.time || "99:99").localeCompare(b.time || "99:99"); });
          renderPlan();
          $("morningPlan").value = "";
          closeMorning(true);
          if (lines.length) {
            toast("আজকের রুটিন সাজানো হয়ে গেছে। বিসমিল্লাহ বলে শুরু করে দাও!");
            scheduleAutoSave();
          } else {
            toast("কিছু লেখা হয়নি — রুটিনটা নিচে গিয়ে সাজিয়ে নিও।");
          }
        });
        $("morningModal").addEventListener("click", function (e) {
          if (e.target === this) closeMorning(true);
        });

        /* ---------- end-of-day closing popup ---------- */
        function openClosing() {
          var total = studySeconds();
          var goalSec = parseInt($("goalSelect").value, 10) * 3600;
          var donePlan = state.plan.filter(function (p) { return p.done; }).length;
          var pct = goalSec ? Math.min(100, Math.floor((total / goalSec) * 100)) : 0;
          $("closingLine").textContent = total >= goalSec
            ? "আজকের লক্ষ্য পূরণ হয়েছে — আলহামদুলিল্লাহ! এমন দিনই তোমাকে এগিয়ে নেবে। এখন ভালো করে বিশ্রাম নাও, কাল ভোরে আবার দেখা হবে।"
            : total > 0
              ? "আজ যতটুকু পড়েছো, সেটাই আজকের জয়। কাল আরেকটু এগিয়ে যাওয়ার চেষ্টা কোরো। এখন বিশ্রাম নাও, কাল ভোরে আবার দেখা হবে।"
              : "আজ পড়া লগ হয়নি। মন খারাপ কোরো না — কাল ভোরে নতুন করে শুরু কোরো।";
          function fact(label, value) {
            return '<div class="fact"><div class="fl">' + label + '</div><div class="fv">' + value + "</div></div>";
          }
          $("closingStats").innerHTML =
            fact("আজকের মোট পড়া", total > 0 ? fmtDuration(total) : "০ মিনিট") +
            fact("লক্ষ্যের অগ্রগতি", bn(pct) + "% (" + bn($("goalSelect").value) + " ঘণ্টার মধ্যে)") +
            fact("শেষ করা সেশন", bn(state.sessions.filter(function (x) { return x.type !== "বিরতি"; }).length) + "টা") +
            fact("আজকের কঠিন শব্দ", bn(state.vocab.length) + "টা") +
            fact("রুটিনের কাজ শেষ", bn(donePlan) + " / " + bn(state.plan.length) + "টা") +
            fact("লেখা সূত্র", bn(state.formulas.length) + "টা");
          $("closingModal").classList.add("open");
        }
        function closeClosing() { $("closingModal").classList.remove("open"); }
        $("finishDayBtn").addEventListener("click", openClosing);
        $("closingClose").addEventListener("click", closeClosing);
        $("closingOk").addEventListener("click", function () {
          closeClosing();
          toast("আল্লাহ হাফেজ, " + displayName() + "। কাল ভোরে আবার দেখা হবে।");
        });
        $("closingDownload").addEventListener("click", function () {
          $("downloadBtn").click();
        });
        $("closingModal").addEventListener("click", function (e) {
          if (e.target === this) closeClosing();
        });
        document.addEventListener("keydown", function (e) {
          if (e.key === "Escape") {
            if ($("nameModal").classList.contains("open")) { if (userName) closeNameModal(); return; }
            if ($("locationModal").classList.contains("open")) { finishLocationStep(); return; }
            $("installModal").classList.remove("open");
            closeMorning(true); closeClosing();
          }
        });

        /* ---------- laptop folder auto-save ---------- */
        var dirHandle = null;
        var autoSaveTimer = null;
        function reportFileName() {
          var n = new Date();
          return "porar-report-" + n.getFullYear() + "-" + pad(n.getMonth() + 1) + "-" + pad(n.getDate()) + ".txt";
        }
        function setFolderStatus(msg) { $("folderStatus").textContent = msg; }
        function scheduleAutoSave() {
          if (!dirHandle) return;
          clearTimeout(autoSaveTimer);
          autoSaveTimer = setTimeout(saveToFolder, 900);
        }
        function saveToFolder() {
          if (!dirHandle) return;
          var write = function () {
            return dirHandle.getFileHandle(reportFileName(), { create: true })
              .then(function (fh) { return fh.createWritable(); })
              .then(function (w) {
                return w.write("\ufeff" + buildReport()).then(function () { return w.close(); });
              })
              .then(function () {
                setFolderStatus("ফোল্ডার যুক্ত আছে (" + dirHandle.name + ") — রিপোর্ট নিজে নিজে সেভ হচ্ছে। শেষ সেভ: " +
                  fmtTimeOfDay(new Date()) + "।");
              });
          };
          var perm = dirHandle.queryPermission
            ? dirHandle.queryPermission({ mode: "readwrite" })
            : Promise.resolve("granted");
          perm.then(function (statePerm) {
            if (statePerm === "granted") return write();
            setFolderStatus("ফোল্ডারে সেভের অনুমতি শেষ হয়ে গেছে — আবার “ল্যাপটপের ফোল্ডার যুক্ত করো” চাপ দাও।");
          }).catch(function () {
            setFolderStatus("ফোল্ডারে সেভ করা গেল না — রিপোর্ট ডাউনলোড করে রেখে দিও।");
          });
        }
        $("folderBtn").addEventListener("click", function () {
          if (!window.showDirectoryPicker) {
            toast("এই ব্রাউজারে ফোল্ডার যুক্ত করা যায় না। ল্যাপটপের ক্রোম বা এজ ব্রাউজারে খুললে যাবে; ততক্ষণ রিপোর্ট ডাউনলোড করে রাখো।");
            return;
          }
          window.showDirectoryPicker({ mode: "readwrite" }).then(function (handle) {
            dirHandle = handle;
            $("folderBtn").textContent = "অন্য ফোল্ডার বেছে নাও";
            setFolderStatus("ফোল্ডার যুক্ত হয়েছে (" + handle.name + ") — এখন থেকে রিপোর্ট নিজে নিজে সেভ হবে।");
            toast("ফোল্ডার যুক্ত হয়ে গেছে। সারাদিনের রিপোর্ট ওখানেই জমতে থাকবে।");
            saveToFolder();
          }).catch(function () {
            /* user cancelled the picker — nothing to do */
          });
        });
        ["noteDone", "noteStuck", "noteTomorrow"].forEach(function (id) {
          $(id).addEventListener("input", scheduleAutoSave);
        });

        /* ---------- name popup (first use, and whenever it is changed) ---------- */
        var nameIsFirstUse = false;
        function openNameModal(firstUse) {
          nameIsFirstUse = !!firstUse;
          $("nameTitle").textContent = firstUse
            ? "আসসালামু আলাইকুম! তোমাকে কী নামে ডাকব?"
            : "নামটা বদলে নাও";
          $("nameAsk").textContent = firstUse
            ? "তোমার নামটা লিখে দাও — এরপর থেকে যতবার এই পেজ খুলবে, এই নামেই তোমাকে ডাকা হবে। নামটা এই ডিভাইসেই মনে রাখা হবে, পরে বদলাতেও পারবে।"
            : "নতুন নামটা লিখে দাও — এখন থেকে এই নামেই তোমাকে ডাকা হবে।";
          $("nameInput").value = userName;
          $("nameClose").style.display = firstUse ? "none" : "";
          $("nameCancel").style.display = firstUse ? "none" : "";
          $("nameModal").classList.add("open");
          setTimeout(function () { $("nameInput").focus(); $("nameInput").select(); }, 60);
        }
        function closeNameModal() { $("nameModal").classList.remove("open"); }
        function morningDue() {
          var shown = null;
          try { shown = localStorage.getItem(GREET_KEY); } catch (e) {}
          return shown !== todayKey();
        }
        $("nameForm").addEventListener("submit", function (e) {
          e.preventDefault();
          var name = $("nameInput").value.trim().replace(/\s+/g, " ");
          if (!name) { toast("আগে তোমার নামটা লেখো তো।"); $("nameInput").focus(); return; }
          userName = name;
          try { localStorage.setItem(NAME_KEY, userName); } catch (err) {}
          applyName();
          closeNameModal();
          toast("ঠিক আছে, " + userName + " — এখন থেকে এই নামেই ডাকব।");
          if (nameIsFirstUse) {
            if (needsLocationSetup()) openLocationModal(openMorning);
            else openMorning();
          }
          nameIsFirstUse = false;
        });
        $("nameBtn").addEventListener("click", function () { openNameModal(false); });
        $("nameClose").addEventListener("click", closeNameModal);
        $("nameCancel").addEventListener("click", closeNameModal);
        $("nameModal").addEventListener("click", function (e) {
          if (e.target === this && userName) closeNameModal();
        });

        /* ---------- home-screen / desktop icon ---------- */
        var deferredInstallPrompt = null;
        window.addEventListener("beforeinstallprompt", function (e) {
          e.preventDefault();
          deferredInstallPrompt = e;
          $("installNow").hidden = false;
        });
        window.addEventListener("appinstalled", function () {
          deferredInstallPrompt = null;
          $("installNow").hidden = true;
          $("installModal").classList.remove("open");
          toast("আইকন রাখা হয়ে গেছে — এখন ওই আইকনে চাপ দিলেই পড়ার পেজটা খুলবে।");
        });
        function runInstallPrompt() {
          if (!deferredInstallPrompt) return false;
          var promptEvent = deferredInstallPrompt;
          deferredInstallPrompt = null;
          $("installNow").hidden = true;
          /* the browser's own install dialog (beforeinstallprompt event) */
          var showInstallDialog = promptEvent["prompt"].bind(promptEvent);
          showInstallDialog();
          if (promptEvent.userChoice) {
            promptEvent.userChoice.then(function (choice) {
              if (choice && choice.outcome !== "accepted") {
                $("installModal").classList.add("open");
              }
            }).catch(function () {});
          }
          return true;
        }
        $("installBtn").addEventListener("click", function () {
          if (!runInstallPrompt()) $("installModal").classList.add("open");
        });
        $("installNow").addEventListener("click", function () {
          $("installModal").classList.remove("open");
          runInstallPrompt();
        });
        $("installOk").addEventListener("click", function () {
          $("installModal").classList.remove("open");
        });
        $("installClose").addEventListener("click", function () {
          $("installModal").classList.remove("open");
        });
        $("installModal").addEventListener("click", function (e) {
          if (e.target === this) this.classList.remove("open");
        });

        /* first use: name, then location, then the morning greeting once a day */
        applyName();
        (function maybeGreet() {
          if (!userName) openNameModal(true);
          else if (needsLocationSetup()) {
            openLocationModal(function () { if (morningDue()) openMorning(); });
          }
          else if (morningDue()) openMorning();
        })();

        renderTimer();
        renderVocab();
        renderFormulas();
        renderPlan();
        renderSessions();
        renderStats();
      })();
    