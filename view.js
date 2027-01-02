// 글자·화면 설정을 화면이 그려지기 전에 적용한다. 고르는 칸은 site.js가 만든다.
(() => {
  const e = document.documentElement, dark = matchMedia("(prefers-color-scheme:dark)"), now = { mode: "auto", size: "100" };
  for (const k in now) try { now[k] = localStorage.getItem("view-" + k) || now[k]; } catch {}
  const draw = () => {
    e.dataset.mode = ["light", "dark"].includes(now.mode) ? now.mode : dark.matches ? "dark" : "light";
    e.style.fontSize = ""; // 아이폰은 기기 글자 크기가 바탕이라, 먼저 재고 곱한다
    if (["90", "110", "120", "130"].includes(now.size)) e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) * now.size / 100 + "px";
  };
  window.view = { now, set(k, v) { now[k] = v; try { localStorage.setItem("view-" + k, v); } catch {} draw(); } };
  dark.addEventListener("change", draw); draw();
})();
