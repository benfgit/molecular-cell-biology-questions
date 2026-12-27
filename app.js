// Each lecture page defines LECTURE = [{ topic, slides, learn, questions: [{ q, options, why }] }].
// A leading * marks a correct option. All questions of a topic share one info box.
const root = document.getElementById("questions"), L = "ABCDE";
let n = 0;
const topics = LECTURE.map(t => ({ ...t, items: t.questions.map(item => {
  n++;
  // The shuffle depends only on the question text, so the letters stay the same on every visit.
  let seed = [...item.q].reduce((h, c) => (h * 31 + c.codePointAt(0)) % 2147483647, 7);
  const next = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < 5; i++) next();
  const opts = item.options.map(o => ({ ok: o[0] === "*", t: o.replace(/^\*/, "") }));
  for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
  return { ...item, n, opts, multi: opts.filter(o => o.ok).length > 1 };
}) }));

root.innerHTML = topics.map((t, k) => `<section><h2>${t.topic}</h2>
${t.items.map(x => `<fieldset id="q${x.n}"><legend>${x.n}. ${x.q}</legend>
${x.multi ? '<p class="hint">Several answers are correct</p>' : ""}
${x.opts.map((o, i) => `<label class="opt"><input type="${x.multi ? "checkbox" : "radio"}" name="a${x.n}"><span>${L[i]}) ${o.t}</span></label>`).join("")}
<div class="buttons"><button type="button" class="check">Check answer</button><button type="button" class="second toggle" aria-expanded="false" aria-controls="info${k}">Learn this topic</button></div>
<div class="why" role="status"></div></fieldset>`).join("")}
<div class="learn" id="info${k}" hidden>${t.learn}<p class="muted">${t.slides ? `Lecture slides: ${t.slides}` : "Based on the course schedule and textbook knowledge, not on slides."}</p></div></section>`).join("");

topics.forEach((t, k) => {
  // The one info box of the topic moves to the question where it was opened.
  const info = document.getElementById("info" + k), toggles = [...info.parentElement.querySelectorAll(".toggle")];
  toggles.forEach(button => button.onclick = () => {
    const open = button.getAttribute("aria-expanded") === "false", before = button.getBoundingClientRect().top;
    toggles.forEach(b => { const on = open && b === button; b.setAttribute("aria-expanded", String(on)); b.textContent = on ? "Hide info" : "Learn this topic"; });
    if (open) button.closest("fieldset").append(info);
    info.hidden = !open;
    // Keep the clicked button in place if the box closed further up.
    scrollBy(0, button.getBoundingClientRect().top - before);
  });
  t.items.forEach(setUpQuestion);
});

function setUpQuestion(x) {
  const box = document.getElementById("q" + x.n), check = box.querySelector(".check"), why = box.querySelector(".why");
  const labels = [...box.querySelectorAll(".opt")];
  let checked = false;
  check.onclick = () => {
    checked = !checked;
    if (!checked) {
      labels.forEach(el => { el.classList.remove("right", "wrong"); el.querySelector(".tag")?.remove(); const i = el.querySelector("input"); i.disabled = i.checked = false; });
      why.innerHTML = "";
      check.textContent = "Check answer";
      return;
    }
    const picks = labels.map(el => el.querySelector("input").checked), any = picks.includes(true);
    labels.forEach((el, i) => {
      const ok = x.opts[i].ok;
      el.querySelector("input").disabled = true;
      if (!ok && !picks[i]) return;
      el.classList.add(ok ? "right" : "wrong");
      el.insertAdjacentHTML("beforeend", `<span class="tag">${!ok ? "Wrong" : picks[i] || !any || !x.multi ? "Correct" : "Missed"}</span>`);
    });
    const verdict = !any ? "Solution:" : x.opts.every((o, i) => o.ok === picks[i]) ? "Correct." : "Not quite.";
    why.innerHTML = `<strong>${verdict}</strong> ${x.why}`;
    check.textContent = "Try again";
  };
}
