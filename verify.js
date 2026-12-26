// verify.html?c=<number>: looks the certificate up in the register (certs/{number}, written once when it was issued)
(() => {
  const $ = id => document.getElementById(id), box = $("res"), el = (t, s, c) => { const e = document.createElement(t); e.textContent = s; if (c) e.className = c; return e };
  const clean = s => { s = String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); return s.length === 12 && s.startsWith("PN") ? s.slice(2) : s };
  const show = (kind, title, ...more) => { box.className = "res " + kind; box.replaceChildren(el("h2", title), ...more); box.hidden = false };
  let run = 0;
  async function check(raw) {
    const c = clean(raw), me = ++run; $("c").value = c.length === 10 ? "PN-" + c.slice(0, 5) + "-" + c.slice(5) : raw;
    const none = () => show("no", "❌ لا توجد شهادة بهذا الرقم", el("p", "لم نجد هذا الرقم في سجل المنصة. راجع الرقم حرفًا حرفًا. إن كان صحيحًا، فالشهادة غير صادرة عن المنصة، أو أُلغي رقمها."));
    if (!/^[A-HJ-NP-Z2-9]{10}$/.test(c)) return none();
    show("", "⏳ جارٍ التحقق…");
    let r, d;
    try { r = await fetch("https://firestore.googleapis.com/v1/projects/panther-platform/databases/(default)/documents/certs/" + c, { cache: "no-store" }); d = await r.json() } catch (e) { r = null }
    if (me !== run) return;
    if (r && r.status === 404) return none();
    if (!r || !r.ok || !d.fields) return show("", "تعذّر التحقق الآن", el("p", "لم نتمكن من الوصول إلى السجل، وهذا لا يعني أن الشهادة غير صحيحة. تأكد من الاتصال ثم حاول مرة أخرى."));
    const f = Object.fromEntries(Object.entries(d.fields).map(([k, v]) => [k, v.stringValue != null ? v.stringValue : +v.integerValue])), p = Math.round(f.c * 100 / f.n);
    const dl = document.createElement("dl"), row = (a, b) => { if (b) { const dd = el("dd", b); dd.dir = "auto"; dl.append(el("dt", a), dd) } };
    row("الاسم", f.name); row("الشهادة", f.t === "std" ? "شهادة إتقان" : "شهادة اجتياز اختبار محاكٍ"); row("الموضوع", f.sub); row("المسار", f.tr);
    row("النتيجة", p + "% (" + f.c + " من " + f.n + ")"); row("التاريخ", new Date(f.at).toLocaleDateString("ar-SA-u-ca-gregory-nu-latn", { day: "numeric", month: "long", year: "numeric" }));
    row("رقم الاعتماد", "PN-" + c.slice(0, 5) + "-" + c.slice(5));
    show("ok", "✅ شهادة صادرة عن منصة Panther", dl, el("p", "قارن هذه البيانات بالمكتوب على الشهادة. إن اختلف شيء منها، فالشهادة معدّلة.", "small"));
  }
  $("f").onsubmit = e => { e.preventDefault(); if ($("c").value.trim()) check($("c").value); else $("c").focus() };
  const q = new URLSearchParams(location.search).get("c"); if (q) check(q.slice(0, 24));
})();
