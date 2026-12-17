# Lipid Simulation Lab — Desk & Bench

Interactive lipid chemistry for undergraduate biochemistry students, in English and Turkish. Part of the Study Hall in [Desk & Bench](https://ugurlab.github.io/desk-and-bench/).

- Open the lab: https://ugurlab.github.io/lipid-simulation-lab/app/
- Tool page: https://ugurlab.github.io/lipid-simulation-lab/
- ZIP package (offline use on a computer): https://ugurlab.github.io/lipid-simulation-lab/lipid-simulation-lab.zip
- Catalogue: https://ugurlab.github.io/desk-and-bench/

The tool page uses the catalogue's shared stylesheet and rules: read https://github.com/ugurlab/desk-and-bench/blob/main/DESIGN.md before editing it.

## Files
| File | Purpose |
| --- | --- |
| `app/index.html` | The lab itself, a single HTML file built from `src/`. The ZIP contains the same file as `lipid-simulation-lab.html` |
| `src/` | Source modules: chemistry core, SVG drawing, one file per lab section, styles |
| `build.py` | Joins `src/` into `app/index.html` (`python3 build.py`) |
| `index.html` | The tool page |
| `lipid-simulation-lab.zip` | `lipid-simulation-lab.html` and `READ-ME.txt` |
| `assets/` | Screenshots |

## Use
Open the lab from the link above on a computer, tablet or phone. To use it offline on a computer, extract the ZIP and open `lipid-simulation-lab.html` in Chrome, Edge or Firefox. The EN/TR button switches the language; the lab starts in Turkish when the browser is set to Turkish. It keeps nothing between visits and sends nothing over the internet.

## What it covers
1. **Fatty acids:** build a chain of 4–24 carbons and make any C–C bond cis or trans; systematic name, shorthand (Δ), ω family, formula, molar mass, melting point where measured; packing of five chains compared with the saturated chain; melting-point chart; quiz.
2. **Triglycerides:** choose the fatty acid at sn-1, sn-2 and sn-3; name, molar mass, saponification and iodine values, chirality of glycerol C2; saponification to glycerol and soap; comparison with real oils.
3. **Self-assembly:** a detergent, a lysophospholipid or a phospholipid gathers into a micelle, a vesicle or an inverted phase, depending on the shape of the molecule.

## Data and sources
- Fatty acid melting points: Van den Bremt et al. 2012, OCL 19:83, Table 1 (https://doi.org/10.1051/ocl.2012.0441). Fatty acids not in that table get no number.
- Saponification and iodine values of oils: Codex Standard for Named Vegetable Oils (CXS 210-1999), Table 2.
- Self-assembly: the structure each molecule forms follows the packing parameter of Israelachvili, Mitchell & Ninham 1976 (https://doi.org/10.1039/F29767201525), computed with Tanford's chain formulas and approximate head-group areas; the drawings are simplified.

## Language
The app has an English/Turkish switch, an exception to the English-only rule of the catalogue (see DESIGN.md section 2). This README, the tool page and the repository stay in English.

## Changes
- 1.0: First release. On the release day the titration exercise, the CMC panel, the packing-parameter panel and the Membranes section were removed to keep the lab simple, and heading sizes were evened out; the version label stayed 1.0.

## Credits
Lipid Simulation Lab was designed by Ugur Comlekcioglu and built with Claude (Anthropic).

## Licence
Lipid Simulation Lab is open source under the [MIT License](LICENSE). You are welcome to use, change and share it, including in your own projects, as long as you keep the copyright notice and the licence text, which credit the original author. The licence text is also kept in a comment at the top of the lab's HTML file, so every downloaded copy carries it.
