// 주간(07~19시)·야간 화면, 근무표 모양 영상 달력, 지도 받은 횟수
const LANG = document.documentElement.lang, fmt = (o) => new Intl.DateTimeFormat(LANG, { timeZone: "UTC", ...o });
const T = {
  ko: { night: "야간 화면으로 보기", day: "주간 화면으로 보기", max: (n) => `한도 약 ${n}번`, got: (n) => `이번 달 ${n}번 받음`, fail: "횟수를 불러오지 못했습니다", wait: "세는 중", on: (d) => `${d}에 올린 영상`, roster: (m) => `${m} 근무표`, cell: ["영", "쇼", "휴"], has: (d, n) => `${d}, 영상 ${n}편`, err: "영상 목록을 불러오지 못했습니다.", ch: "유튜브 채널에서 보기", ok: "복사했습니다", hold: "글을 길게 눌러 복사해 주세요" },
  en: { night: "Switch to night view", day: "Switch to day view", max: (n) => `Limit: about ${n}`, got: (n) => `Downloads this month: ${n}`, fail: "The count could not be loaded", wait: "Counting", on: (d) => `Posted on ${d} (in Korean)`, roster: (m) => `${m} roster`, cell: ["V", "S", "–"], has: (d, n) => `${d}, videos: ${n}`, err: "The video list could not be loaded.", ch: "See the YouTube channel", ok: "Copied", hold: "Press and hold the text to copy it" },
  es: { night: "Ver en modo noche", day: "Ver en modo día", max: (n) => `Límite: unas ${n}`, got: (n) => `Descargas este mes: ${n}`, fail: "No se ha podido cargar el contador", wait: "Contando", on: (d) => `Publicado el ${d} (en coreano)`, roster: (m) => `Turnos de ${m}`, cell: ["V", "S", "–"], has: (d, n) => `${d}, vídeos: ${n}`, err: "No se ha podido cargar la lista de vídeos.", ch: "Ver el canal de YouTube", ok: "Copiado", hold: "Mantén pulsado el texto para copiarlo" },
  ru: { night: "Ночной вид", day: "Дневной вид", max: (n) => `Лимит: около ${n}`, got: (n) => `Загрузок за месяц: ${n}`, fail: "Не удалось загрузить счётчик", wait: "Считаем", on: (d) => `Опубликовано ${d} (на корейском)`, roster: (m) => `График: ${m}`, cell: ["В", "S", "–"], has: (d, n) => `${d}, видео: ${n}`, err: "Не удалось загрузить список видео.", ch: "Открыть канал на YouTube", ok: "Скопировано", hold: "Нажмите на текст и удерживайте, чтобы скопировать" },
  zh: { night: "切换到夜班画面", day: "切换到白班画面", max: (n) => `上限约${n}次`, got: (n) => `本月已下载${n}次`, fail: "无法读取次数", wait: "正在统计", on: (d) => `${d}发布的视频（韩语）`, roster: (m) => `${m}排班表`, cell: ["视", "短", "休"], has: (d, n) => `${d}，${n}个视频`, err: "无法读取视频列表。", ch: "前往YouTube频道", ok: "已复制", hold: "请长按文字复制" },
  ja: { night: "夜勤の画面にする", day: "日勤の画面にする", max: (n) => `上限 約${n}回`, got: (n) => `今月のダウンロード ${n}回`, fail: "回数を読み込めませんでした", wait: "数えています", on: (d) => `${d}に公開した動画（韓国語）`, roster: (m) => `${m}の勤務表`, cell: ["動", "短", "休"], has: (d, n) => `${d}、動画${n}本`, err: "動画の一覧を読み込めませんでした。", ch: "YouTubeチャンネルで見る", ok: "コピーしました", hold: "文を長押ししてコピーしてください" },
}[LANG.slice(0, 2)];
for (const a of document.querySelectorAll("[data-lang]")) a.addEventListener("click", () => { try { localStorage.setItem("lang", a.dataset.lang); } catch {} });
{ const m = document.querySelector(".lang"); if (m) { document.addEventListener("click", (e) => { if (!m.contains(e.target)) m.open = false; }); m.addEventListener("keydown", (e) => { if (e.key === "Escape") { m.open = false; m.firstChild.focus(); } }); } }
const $ = (q, e = document) => e.querySelector(q), kst = () => new Date(Date.now() + 9 * 3600000);
{
  const h = kst().getUTCHours(); let s = h >= 7 && h < 19 ? "day" : "night"; const btn = $("#shift");
  const put = () => { document.documentElement.dataset.shift = s; if (btn) btn.textContent = s === "day" ? T.night : T.day; };
  put(); btn?.addEventListener("click", () => { s = s === "day" ? "night" : "day"; put(); });
}
export async function count(method = "GET") {
  const c = window.SITE; if (!c.counter) throw 0;
  const r = await fetch(c.counter + "/map", { method, signal: AbortSignal.timeout(6000) }); if (!r.ok) throw r.status; return (await r.json()).n;
}
export function meter(n) {
  const c = window.SITE, max = Math.floor(c.limit / c.bytes / 100) * 100, m = $(".meter"); if (!m) return max;
  const f = (x) => x.toLocaleString(LANG);
  $("[data-max]", m).textContent = T.max(f(max)); $("[data-mb]", m).textContent = Math.round(c.bytes / 1e6);
  $("[data-n]", m).textContent = n == null ? T.fail : T.got(f(n));
  $(".bar i", m).style.width = n ? Math.max(1.5, Math.min(100, n / max * 100)) + "%" : 0;
  return max;
}
if ($(".meter")) { meter(null); $("[data-n]").textContent = T.wait; count().then(meter, () => meter(null)); }

const box = $(".roster");
if (box) fetch("videos.json").then((r) => r.json()).then((list) => {
  const by = {}; for (const [d, id, short, t] of list) (by[d] ??= []).push({ id, short, t });
  const last = list.at(-1)[0], first = list[0][0]; let ym = last.slice(0, 7), pick = last;
  const days = $(".days", box), out = $(".picked", box), [prev, next] = box.querySelectorAll("header button");
  const show = () => {
    out.replaceChildren(); const p = document.createElement("p"); p.textContent = T.on(fmt({ month: "long", day: "numeric" }).format(new Date(pick))); out.append(p);
    for (const v of by[pick]) { const a = document.createElement("a"); a.href = "https://www.youtube.com/" + (v.short ? "shorts/" : "watch?v=") + v.id; a.textContent = v.t; a.lang = "ko"; out.append(a); }
  };
  const draw = () => {
    const [y, m] = ym.split("-").map(Number); $("h2", box).textContent = T.roster(fmt({ month: "long" }).format(new Date(ym + "-01"))); days.replaceChildren();
    for (let w = 0; w < 7; w++) { const s = document.createElement("span"); s.textContent = fmt({ weekday: "short" }).format(new Date(Date.UTC(2026, 10, 1 + w))); days.append(s); }
    for (let i = new Date(y, m - 1, 1).getDay(); i--;) days.append(document.createElement("div"));
    for (let d = 1; d <= new Date(y, m, 0).getDate(); d++) {
      const k = `${ym}-${String(d).padStart(2, "0")}`, v = by[k], e = document.createElement(v ? "button" : "i"), long = v?.some((x) => !x.short), sh = v?.some((x) => x.short);
      if (v) { e.type = "button"; e.className = (long ? "long" : "short") + (long && sh ? " both" : ""); e.ariaPressed = k === pick; e.ariaLabel = T.has(fmt({ month: "long", day: "numeric" }).format(new Date(k)), v.length); e.onclick = () => { pick = k; draw(); show(); $('[aria-pressed=true]', days)?.focus({ preventScroll: true }); }; }
      else if (k < first || k > last) e.className = "none";
      e.append(d); if (v || !e.className) { const b = document.createElement("b"); b.textContent = T.cell[v ? (long ? 0 : 1) : 2]; e.append(b); } days.append(e);
    }
    prev.disabled = ym <= first.slice(0, 7); next.disabled = ym >= last.slice(0, 7);
  };
  const go = (n) => { const [y, m] = ym.split("-").map(Number); const t = new Date(Date.UTC(y, m - 1 + n, 1)); ym = t.toISOString().slice(0, 7); draw(); };
  prev.onclick = () => go(-1); next.onclick = () => go(1); draw(); show();
}).catch(() => { $(".picked", box).innerHTML = `<p>${T.err} <a href="https://www.youtube.com/@교대근무개발실">${T.ch}</a></p>`; });

for (const b of document.querySelectorAll("[data-copy]")) b.onclick = async () => {
  b.dataset.label ||= b.textContent;
  try { await navigator.clipboard.writeText($("blockquote", b.parentElement).textContent.trim()); b.textContent = T.ok; } catch { b.textContent = T.hold; }
  setTimeout(() => { b.textContent = b.dataset.label; }, 2500);
};
