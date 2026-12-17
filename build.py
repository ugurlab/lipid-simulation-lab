import pathlib,sys
src=pathlib.Path(__file__).parent/'src'
order=['chem.js','draw.js','core.js','m_fatty.js','m_tag.js','m_assembly.js','m_membrane.js','main.js']
js='\n'.join((src/f).read_text() for f in order if (src/f).exists())
lic=(src/'license.txt').read_text() if (src/'license.txt').exists() else ''
panels=''.join(f'<section id="{i}" hidden></section>' for i in ['fatty','tag','assembly','membrane'])
html=f'''<!doctype html>
<!--
{lic}-->
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lipid Simulation Lab · Desk &amp; Bench</title>
<style>
{(src/'style.css').read_text()}</style>
<header><div class="app-id"><a class="db-link" href="https://ugurlab.github.io/desk-and-bench/">Desk &amp; Bench</a><strong id="appName"></strong></div><div class="head-right"><div class="lang" role="group" aria-label="Language / Dil"><button type="button" data-lang="en">EN</button><button type="button" data-lang="tr">TR</button></div><span id="version"></span></div></header>
<main><div class="hero"><h1 id="heroTitle"></h1><p class="lead" id="heroLead"></p></div>
<nav class="tabs" id="tabs"></nav>
{panels}
</main>
<footer class="made-by" id="madeBy"></footer>
<script>
'use strict';
{js}
</script>
</html>
'''
out=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else 'app/index.html')
out.write_text(html); print(out, len(html))
