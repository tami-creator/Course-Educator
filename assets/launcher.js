// ===== PENGATURAN (berlaku untuk semua modul dan negara) =====

// Isi kursus: [nama folder, tulisan di tombol]. Hapus baris yang tidak dipakai.
const STEPS = [
  ["pre-test", "Pre-test"],
  ["lesson", "Lesson"],
  ["post-test", "Post-test"]
];

// kode folder: [nama negara, bahasa lokal]. Isi "" kalau hanya bahasa Inggris.
const COUNTRIES = {
  th: ["Thailand", "ไทย"],
  id: ["Indonesia", "Bahasa Indonesia"],
  br: ["Brunei", "Bahasa Melayu"],
  my: ["Malaysia", "Bahasa Melayu"],
  sg: ["Singapore", ""],
  ph: ["Philippines", "Filipino"],
  vn: ["Viet Nam", "Tiếng Việt"],
  mm: ["Myanmar", "မြန်မာ"],
  la: ["Lao PDR", "ລາວ"],
  tl: ["Timor-Leste", "Tetun"],
  kh: ["Cambodia", "ខ្មែរ"]
};

// Letak kursus, contoh: m0/id/en/pre-test/index.html
//                       m0/id/local/pre-test/index.html
const START_FILE = "index.html";

// ===== SAMPAI SINI =====

const [, mod, code] = location.pathname.match(/\/m(\d+)\/([a-z]{2})\//);
const [country, local] = COUNTRIES[code];
const langs = local ? [["en", "English"], ["local", local]] : [["en", "English"]];
const names = STEPS.map(s => s[1].toLowerCase());
const list = names.length > 1 ? names.slice(0, -1).join(", ") + " and " + names.at(-1) : names[0];
let lang = "en", step = 0, request = 0;

document.title = `Digital You · Module ${mod} (${country}) · Educator demo`;
const langButtons = langs.map(([k, n]) => `<button class="lang" data-lang="${k}">${n}</button>`).join("");
document.body.innerHTML = `
<main id="home">
  <h1>Digital You · Module ${mod}</h1>
  <p class="intro">Demo of the ${country} educator course: ${list} in one run.${local ? " Language can be changed in the player bar." : ""}</p>
  <div class="row">${STEPS.map((s, i) => `<span class="pill">${i + 1} · ${s[1]}</span>`).join("")}</div>
  <div class="row"><span class="label">Language</span>${langButtons}</div>
  <button id="start">Start full screen</button>
  <p class="hint">Keyboard: Tab to move, Enter to choose.</p>
  <p><a href="../../">All courses</a></p>
</main>
<div id="player" hidden>
  <iframe id="frame" title="Course" allow="autoplay; fullscreen"></iframe>
  <nav>
    <span class="where"><b>Digital You · Module ${mod}</b> <span id="now"></span></span>
    <button id="prev" aria-label="Previous part">◀</button>
    <button id="next" aria-label="Next part">▶</button>
    ${local ? langButtons : ""}
    <button id="exit">Exit</button>
  </nav>
</div>`;

const $ = id => document.getElementById(id);

function markLang() {
  document.querySelectorAll(".lang").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === lang));
}

async function show() {
  const [folder, label] = STEPS[step];
  const url = `${lang}/${folder}/${START_FILE}`;
  const mine = ++request;
  $("now").textContent = `${step + 1}/${STEPS.length} ${label}`;
  $("prev").disabled = step === 0;
  $("next").disabled = step === STEPS.length - 1;
  $("frame").src = "about:blank";
  const ok = await fetch(url, { method: "HEAD" }).then(r => r.ok, () => false);
  if (mine !== request) return;
  // Kalau kursus asli belum di-upload, tampilkan konten contoh.
  $("frame").src = ok ? url : "../../assets/sample.html?" + new URLSearchParams({
    m: mod, country, step: label, lang: langs.find(l => l[0] === lang)[1]
  });
}

document.querySelectorAll(".lang").forEach(b => b.onclick = () => {
  if (lang === b.dataset.lang) return;
  lang = b.dataset.lang;
  markLang();
  if (!$("player").hidden) show();
});
$("start").onclick = () => {
  $("home").hidden = true;
  $("player").hidden = false;
  document.documentElement.requestFullscreen?.().catch(() => {});
  step = 0;
  show();
  $("next").focus();
};
$("prev").onclick = () => { step--; show(); };
$("next").onclick = () => { step++; show(); };
$("exit").onclick = () => {
  request++;
  $("frame").src = "about:blank";
  if (document.fullscreenElement) document.exitFullscreen();
  $("player").hidden = true;
  $("home").hidden = false;
  $("start").focus();
};
markLang();
