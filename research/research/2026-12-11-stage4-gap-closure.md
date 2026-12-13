# 2026-12-11 — Stage 4 Research Pass: Closing High-Priority Gaps (`WUI-Q009`, `Q010`, `Q011`, `Q018`–`Q020`)

## Scope

This pass adds six directly inspected full-text primary sources (`WUI-S034` through `WUI-S039`), six bounded claims (`WUI-C023`–`WUI-C028`), five small-app interaction cases (`WUI-K018`–`WUI-K022`), five impact records (`WUI-I017`–`WUI-I021`), and two glossary terms (`WUI-G016`–`WUI-G017`) to the canonical Research Factory ledgers under `microapps/_shared/wordless-ui/research/research/`. Released frozen system packages (`v0.1.0`, `v0.1.1`, `v0.1.2`, `reference`, `composition-study`) are preserved unmodified.

## Directly Inspected Primary Sources

1. **`WUI-S034` — W3C WCAG 2.2 Understanding SC 2.5.7: Dragging Movements (Level AA)**  
   - **URL:** `https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html`  
   - **Finding:** Any interaction operated by dragging (kanban/task-board moves, selection rectangles, sliders, line drawing) requires an equivalent single-pointer non-dragging alternative (e.g., tap-to-select + tap-destination/arrow/menu, or two-corner tap selection), evaluated independently of keyboard operability.  
   - **Boundary:** Governs input operability for move/copy and scope selection (`WUI-Q019`, `WUI-Q020`); does not prove visual comprehension of a wordless icon or boundary.

2. **`WUI-S035` — Lujie et al. (2024), *PLOS ONE* 19(9): e0305290 (`PMC11371222`)**  
   - **URL:** `https://pmc.ncbi.nlm.nih.gov/articles/PMC11371222/`  
   - **Finding:** Across 120 official icons from 24 agencies (15 functions, N=223), concrete figurative icons and combination icons pairing concrete action imagery with established modifiers (`⊘`, `✔`) outranked minimalist/generalized silhouettes; factor analysis extracted six perceptual dimensions (*Interesting, Simple, Familiar, Recognizable, Concrete, Close semantic distance*; Cronbach's α = 0.868–0.987).  
   - **Boundary:** Measures appropriateness ranking and subjective semantic ratings in a predominantly young (68.2% aged 18–45), educated (82.9% college/graduate) sample for health signage; does not substitute for objective cold-start software task tests (`WUI-Q018`).

3. **`WUI-S036` — Ambrosecchia et al. (2015), *Frontiers in Human Neuroscience* 9:283 (`PMC4435042`)**  
   - **URL:** `https://pmc.ncbi.nlm.nih.gov/articles/PMC4435042/`  
   - **Finding:** Across three experiments (Exp 1 N=24; Exp 2 & 3 N=28 each), incompatible spatial SRC practice eliminated handle-hand correspondence for broken-handle objects at 5- and 30-minute delays (5–6 ms, p = 0.5) while intact-handle objects retained a significant 27 ms affordance effect (478 vs 505 ms, p < 0.001). Object graspability/affordance and spatial location compatibility are distinct, competing mechanisms.  
   - **Boundary:** Laboratory keypress RT study with right-handed Italian undergraduates viewing grayscale photographs of household vessels; consumer flat-screen controls still require direct task tests (`WUI-Q009`).

4. **`WUI-S037` — Zou et al. (2025), *Journal of Eye Movement Research* 18(5):37 (`PMC12452573`)**  
   - **URL:** `https://pmc.ncbi.nlm.nih.gov/articles/PMC12452573/`  
   - **Finding:** Eye-tracking study (N=42, 40 valid datasets) showing spatial endpoints/closure (AOI1 vs AOI4 TFD Δ = 5176.5 ms, p < 0.001, d = 3.45) and continuous paths (AOI3 vs AOI4 SAC Δ = 3.35, p < 0.001, d = 2.52) guided visual attention far more effectively than isolated dynamic motion; similarity without spatial association failed to group attention (AOI2 vs AOI4 TFD Δ = 91.3 ms, p = 0.998).  
   - **Boundary:** Non-narrative 360° VR scene with fixed camera rather than 2D app UI; motivates explicit closed spatial boundaries and continuous paths over motion-only or similarity-only grouping (`WUI-Q020`, `WUI-Q011`).

5. **`WUI-S038` — Eriksson et al. (2018), *Heliyon* 4(6):e00660 (`PMC6040259`)**  
   - **URL:** `https://pmc.ncbi.nlm.nih.gov/articles/PMC6040259/`  
   - **Finding:** Mixed-methods eye-tracking and physical assembly study (N=57) comparing three wordless, audio-free POV instructions designed on information equivalence: Structural Diagram (N=17, mean 2.06 errors / 222.4 s), single-page Action Diagram (N=20, mean 2.85 errors / 298.1 s), and Live Action Video (N=20, mean 1.70 errors / 239.5 s). Between-group ANOVA was non-significant (error p = 0.299; time p = 0.106), but higher gaze time predicted faster assembly for the Structural Diagram (r = −0.73, p < 0.05) and did not rescue weak step-by-step action panels. Upgrades the `WUI-S013`/`WUI-S014` abstract-only discovery leads with direct full-text evidence (`WUI-Q010`, `WUI-Q011`).  
   - **Boundary:** Modest per-group N (17–20) on one 10-point physical toy assembly; optional re-study time during build was unmeasured.

6. **`WUI-S039` — Varkentin et al. (2025/2026), *Memory & Cognition* 54(1):27–44 (`PMC12864196`)**  
   - **URL:** `https://pmc.ncbi.nlm.nih.gov/articles/PMC12864196/`  
   - **Finding:** Preregistered study of older adults (N=143, ages 62–86) comparing 3-panel pictorial vs textual bridging-inference comprehension. Pictorial narratives outperformed textual ones overall (χ²(1) = 4.25, p = .039; OR = 1.80) independent of education (BF = 11.24), but a significant age × codality interaction (χ²(1) = 7.18, p = .007; BF = 3.58) showed pictorial advantage declining with advancing age while textual comprehension remained resilient.  
   - **Boundary:** Three-panel narrative bridging-inference task in German older adults rather than interactive software controls; establishes an age-stratified comprehension caution for wordless onboarding (`WUI-Q010`, `WUI-Q018`).
