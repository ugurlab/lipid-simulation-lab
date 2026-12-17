// ---------- Start ----------
$$('.lang button').forEach(b => b.onclick = () => setLang(b.dataset.lang));
renderShell();
for (const m of MODULES) m.render();
showTab('fatty');
