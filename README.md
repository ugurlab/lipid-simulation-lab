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
2. **Triglycerides:** choose the fatty acid at sn-1, sn-2 and sn-3; name, molar mass, saponification and iodine values, chirality of glycerol C2; saponification to glycerol and soap; comparison with real oils; a titration exercise that ends in identifying an oil.
3. **Self-assembly:** packing parameter P = v/(a₀·l) from head group and tails, with an animation of the resulting micelle, rod, vesicle or inverted phase; SDS and the critical micelle concentration.
4. **Membranes:** eight phosphatidylcholines from DLPC to DLiPC, temperature and cholesterol; gel, fluid and liquid-ordered bilayers; simulated DSC curve.

## Data and sources
- Fatty acid melting points: Van den Bremt et al. 2012, OCL 19:83, Table 1 (https://doi.org/10.1051/ocl.2012.0441). Fatty acids not in that table get no number.
- Main transition temperatures (Tm) of the phosphatidylcholines and the DOPE lamellar–hexagonal transition: Avanti Polar Lipids table of phase transition temperatures (from Silvius 1982 and the NIST LIPIDAT database).
- Saponification and iodine values of oils: Codex Standard for Named Vegetable Oils (CXS 210-1999), Table 2.
- Packing parameter: Israelachvili, Mitchell & Ninham 1976 (https://doi.org/10.1039/F29767201525); chain volume and length from Tanford's formulas.
- SDS: CMC 8.2 mM at 25 °C, about 62 molecules per micelle (commonly cited values).
- Illustrative parts, also noted in the app: the head-group areas of the self-assembly presets and the 15 % chain shortening per cis bond; the bilayer picture, DSC curve shape, order parameter and cholesterol effect come from a simple two-state model, not from measurements.

## Language
The app has an English/Turkish switch, an exception to the English-only rule of the catalogue (see DESIGN.md section 2). This README, the tool page and the repository stay in English.

## Changes
- 1.0: First release.

## Credits
Lipid Simulation Lab was designed by Ugur Comlekcioglu and built with Claude (Anthropic).

## Licence
Lipid Simulation Lab is open source under the [MIT License](LICENSE). You are welcome to use, change and share it, including in your own projects, as long as you keep the copyright notice and the licence text, which credit the original author. The licence text is also kept in a comment at the top of the lab's HTML file, so every downloaded copy carries it.
