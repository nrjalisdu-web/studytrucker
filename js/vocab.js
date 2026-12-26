"use strict";
/* ভোকাবুলারি খাতা — localStorage সংরক্ষণ */
const KEY = "porar-vocab-v3";
const bn = n => String(n).replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[d]);
const SAMPLES = [
  ["Diligent","পরিশ্রমী","A diligent teacher prepares lessons every day.","শিক্ষা"],
  ["Curriculum","পাঠ্যক্রম","The primary curriculum focuses on basic skills.","শিক্ষা"],
  ["Literacy","সাক্ষরতা","Literacy is the foundation of primary education.","শিক্ষা"],
  ["Compulsory","বাধ্যতামূলক","Primary education is compulsory in Bangladesh.","শিক্ষা"],
  ["Abundant","প্রচুর, অঢেল","The village has abundant green fields.","সাধারণ"],
  ["Perseverance","অধ্যবসায়","Perseverance leads to success in exams.","পরীক্ষা"],
  ["Eligible","যোগ্য","Only eligible candidates can apply.","প্রশাসন"],
  ["Appointment","নিয়োগ","She received her appointment letter yesterday.","প্রশাসন"],
  ["Candidate","প্রার্থী","Every candidate must bring the admit card.","পরীক্ষা"],
  ["Merit","মেধা","Selection will be based on merit.","পরীক্ষা"],
  ["Discipline","শৃঙ্খলা","Discipline helps students learn better.","শিক্ষা"],
  ["Encourage","উৎসাহ দেওয়া","Good teachers encourage their students.","শিক্ষা"],
  ["Evaluate","মূল্যায়ন করা","Teachers evaluate students through class tests.","শিক্ষা"],
  ["Environment","পরিবেশ","A clean environment keeps children healthy.","বিজ্ঞান"],
  ["Ancient","প্রাচীন","Dhaka is an ancient city.","সাধারণ"],
  ["Generous","উদার","A generous person helps others happily.","সাধারণ"],
  ["Necessary","প্রয়োজনীয়","Regular practice is necessary for vocabulary.","পরীক্ষা"],
  ["Opportunity","সুযোগ","Education gives every child an opportunity.","সাধারণ"],
  ["Responsibility","দায়িত্ব","Teaching children is a great responsibility.","শিক্ষা"],
  ["Knowledge","জ্ঞান","Knowledge grows when it is shared.","সাহিত্য"],
].map(([word, mean, example, category], i) => ({
  id: "sample-" + i, word, mean, example, category, known: false, created: Date.now() - i
}));

let words;
try {
  words = JSON.parse(localStorage.getItem(KEY));
  if (!Array.isArray(words)) throw new Error("bad");
} catch { words = SAMPLES.slice(); save(); }
let filter = "all", editingId = null;

const $ = id => document.getElementById(id);
const grid = $("wordGrid");

function save() { localStorage.setItem(KEY, JSON.stringify(words)); }
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function visibleWords() {
  const q = $("searchBox").value.trim().toLowerCase();
  return words.filter(w =>
    (filter === "all" || (filter === "known") === !!w.known) &&
    (!q || w.word.toLowerCase().includes(q) || w.mean.includes(q) ||
     (w.example || "").toLowerCase().includes(q) || (w.category || "").includes(q)));
}
function render() {
  const list = visibleWords();
  const known = words.filter(w => w.known).length;
  $("vocabStats").innerHTML =
    `<span>📚 মোট শব্দ: ${bn(words.length)}টি</span>` +
    `<span>✅ জানা: ${bn(known)}টি</span>` +
    `<span>🎯 বাকি: ${bn(words.length - known)}টি</span>`;
  $("emptyNote").hidden = list.length > 0;
  grid.innerHTML = list.map(w => `
    <article class="word-card ${w.known ? "known" : ""}">
      <div class="word-top"><div class="word">${esc(w.word)}</div>
      <span class="cat">${esc(w.category || "সাধারণ")}</span></div>
      <div class="mean">${esc(w.mean)}</div>
      ${w.example ? `<p class="example">“${esc(w.example)}”</p>` : ""}
      <div class="word-actions">
        <button type="button" class="know-btn ${w.known ? "on" : ""}" data-act="know" data-id="${w.id}">
          ${w.known ? "✅ জানা" : "🎯 জানা হিসেবে রাখো"}</button>
        <button type="button" data-act="edit" data-id="${w.id}">✏️ বদলাও</button>
        <button type="button" data-act="del" data-id="${w.id}">🗑️ মুছো</button>
      </div>
    </article>`).join("");
}
grid.addEventListener("click", e => {
  const btn = e.target.closest("button[data-act]");
  if (!btn) return;
  const w = words.find(x => x.id === btn.dataset.id);
  if (!w) return;
  if (btn.dataset.act === "know") { w.known = !w.known; save(); render(); }
  if (btn.dataset.act === "del" && confirm(`“${w.word}” শব্দটা মুছে ফেলবে?`)) {
    words = words.filter(x => x.id !== w.id); save(); render();
  }
  if (btn.dataset.act === "edit") {
    editingId = w.id;
    $("fWord").value = w.word; $("fMean").value = w.mean;
    $("fExample").value = w.example || ""; $("fCategory").value = w.category || "সাধারণ";
    $("formTitle").textContent = "✏️ শব্দ বদলাও";
    $("submitBtn").textContent = "সেভ করো";
    $("cancelEditBtn").hidden = false;
    $("fWord").focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
});
function resetForm() {
  editingId = null;
  $("vocabForm").reset();
  $("formTitle").textContent = "➕ নতুন শব্দ যোগ করো";
  $("submitBtn").textContent = "যোগ করো";
  $("cancelEditBtn").hidden = true;
}
$("cancelEditBtn").addEventListener("click", resetForm);
$("vocabForm").addEventListener("submit", e => {
  e.preventDefault();
  const data = {
    word: $("fWord").value.trim(), mean: $("fMean").value.trim(),
    example: $("fExample").value.trim(), category: $("fCategory").value
  };
  if (!data.word || !data.mean) return;
  if (editingId) {
    Object.assign(words.find(w => w.id === editingId), data);
  } else {
    words.unshift({ id: "w" + Date.now(), known: false, created: Date.now(), ...data });
  }
  save(); resetForm(); render();
});
$("searchBox").addEventListener("input", render);
$("filterRow").addEventListener("click", e => {
  const btn = e.target.closest("button[data-filter]");
  if (!btn) return;
  filter = btn.dataset.filter;
  document.querySelectorAll("#filterRow .chip").forEach(c =>
    c.classList.toggle("active", c === btn));
  render();
});

/* ব্যাকআপ */
$("exportBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(words, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "vocabulary-backup.json";
  a.click();
  URL.revokeObjectURL(a.href);
});
$("importFile").addEventListener("change", async e => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (!Array.isArray(data) || !data.every(w => w.word && w.mean)) throw new Error("bad");
    if (!confirm(`${bn(data.length)}টি শব্দের ব্যাকআপ তোলা হবে। এখনকার তালিকা বদলে যাবে — ঠিক আছে?`)) return;
    words = data.map((w, i) => ({
      id: w.id || "imp" + i, word: String(w.word), mean: String(w.mean),
      example: String(w.example || ""), category: String(w.category || "সাধারণ"),
      known: !!w.known, created: w.created || Date.now()
    }));
    save(); render();
    alert("ব্যাকআপ তোলা হয়েছে ✅");
  } catch { alert("এই ফাইলটা ঠিক ব্যাকআপ ফাইল নয়।"); }
  e.target.value = "";
});

/* ফ্ল্যাশকার্ড */
let flashList = [], flashIdx = 0;
function showFlash() {
  const w = flashList[flashIdx];
  if (!w) return closeFlash();
  $("flashCard").classList.remove("flipped");
  $("flashProgress").textContent = `কার্ড ${bn(flashIdx + 1)} / ${bn(flashList.length)}`;
  $("flashWord").textContent = w.word;
  $("flashMean").textContent = w.mean;
  $("flashExample").textContent = w.example ? "“" + w.example + "”" : "";
}
function closeFlash() { $("flashOverlay").hidden = true; render(); }
$("flashBtn").addEventListener("click", () => {
  flashList = visibleWords().slice().sort(() => Math.random() - 0.5);
  if (!flashList.length) return alert("ফ্ল্যাশকার্ডের জন্য কোনো শব্দ নেই।");
  flashIdx = 0;
  $("flashOverlay").hidden = false;
  showFlash();
});
$("flashCard").addEventListener("click", () => $("flashCard").classList.toggle("flipped"));
$("flashClose").addEventListener("click", closeFlash);
function markFlash(known) {
  const w = words.find(x => x.id === flashList[flashIdx]?.id);
  if (w) { w.known = known; save(); }
  flashIdx++;
  if (flashIdx >= flashList.length) { alert("সব কার্ড শেষ! 🎉"); closeFlash(); }
  else showFlash();
}
$("flashKnown").addEventListener("click", () => markFlash(true));
$("flashUnknown").addEventListener("click", () => markFlash(false));
$("flashNext").addEventListener("click", () => {
  flashIdx = (flashIdx + 1) % flashList.length; showFlash();
});
document.addEventListener("keydown", e => {
  if ($("flashOverlay").hidden) return;
  if (e.key === "Escape") closeFlash();
  if (e.key === " " || e.key === "Enter") { e.preventDefault(); $("flashCard").classList.toggle("flipped"); }
  if (e.key === "ArrowRight") $("flashNext").click();
});
render();
