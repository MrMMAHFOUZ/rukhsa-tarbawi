// Shows the contact details the owner set in the panel (public/site); until then the in-app contact button is named.
(async () => {
  const el = document.getElementById("contact"); if (!el) return;
  try {
    const r = await fetch("https://firestore.googleapis.com/v1/projects/panther-platform/databases/(default)/documents/public/site");
    if (!r.ok) return;
    const f = (await r.json()).fields || {}, mail = f.mail && f.mail.stringValue || "", wa = (f.wa && f.wa.stringValue || "").replace(/\D/g, "");
    const add = (label, href, text) => { const li = document.createElement("li"), a = document.createElement("a"); a.href = href; a.textContent = text; a.dir = "ltr"; li.append(label + ": ", a); el.append(li) };
    if (mail) add("البريد الإلكتروني", "mailto:" + encodeURIComponent(mail).replace("%40", "@"), mail);
    if (wa) add("واتساب", "https://wa.me/" + wa, "+" + wa);
  } catch (e) {}
})();
