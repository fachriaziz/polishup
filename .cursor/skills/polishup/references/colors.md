# Color Tools

Use for pair calculations, named harmony exploration, or adapting explicit color roles. Preserve established palettes unless changes are requested or a scoped defect justifies them. Use [Visual Design](ui-ux/visual-design.md) for color decisions and [Data Visualization](ui-ux/data-visualization.md) for data scales. No calculator establishes good design or complete accessibility.

## Availability

The complete skill includes a prepared helper at [scripts/color.mjs](../scripts/color.mjs), with Color.js already bundled and its [license notice](../scripts/NOTICE.txt). It needs Node.js 22+ and script execution, with no npm installation, global command, Python, MCP, model or network call. The Markdown guidance remains usable without Node. Reuse an adequate available checker if execution is unavailable. Report any remaining gap without installing software automatically.

Resolve the installed skill directory from the harness or the file being read. Run the prepared helper rather than loading its bundled implementation into context as instructions. From any working directory:

```text
node "<absolute-skill-path>/scripts/color.mjs" check "#222222" "#ffffff" --json
node "<absolute-skill-path>/scripts/color.mjs" check --input "<roles.json>" --json
node "<absolute-skill-path>/scripts/color.mjs" generate --input "<palette.json>" --json
```

Keep caller-relative input paths relative to the caller. Do not assume package-cache locations. The optional `polishup-cli` package exposes the same helper through `polishup color ...` or `node "<package>/cli/index.mjs" color ...`. Complete manual, native and installer copies carry the helper. Reading instructions alone does not supply file access or a runtime.

## Check a pair

`color check <foreground> <background>` compares opaque color literals within sRGB. The default minimum is 4.5, a normal-text starting point with applicable standard exceptions. `--minimum <ratio>` accepts a custom number from 1 to 21. Supplying a number does not establish standards applicability. Determine that from the actual role, text and context.

The helper retains inputs and calculates the ratio before display rounding. Transparency, unresolved CSS expressions/channels and unsupported wide-gamut contexts are incomplete. Malformed inputs are errors. It does not composite a page, test rendered states or alter supplied colors to make them pass.

## Check existing roles

Use `color check --input <file|-> --json` with the [role example](#role-input). All colors stay fixed, even unlocked roles. Supply a minimum per pair. Omit harmony fields and preview flags. A passing suggestion from `generate` says nothing about the original pair.

Use the project's resolver or inspect the actual element. Keep the source alias, theme and state beside each result. Resolve the same role again for another theme or interaction. If an alias is missing or cyclic, report it separately even if the browser shows a fallback. A computed color alone cannot establish which token supplied it. For gradients, overlays or unknown composition, leave rendered contrast unverified.

For example, if `action` points to `brand.600` in light mode and `brand.300` in dark mode, use two inputs with the same role names and the resolved values for each mode. Trace a failure back to its mapping before changing a shared brand color. Recheck other consumers if the shared value changes.

## Find nearby tokens

Before adding a color, compare it with resolved roles from the same project, theme and state. For example, run `node scripts/color.mjs match "#181f18" --input tokens.json --json` with this file:

```json
{ "mode": "light", "roles": { "ink": { "color": "#181e18" }, "muted": { "color": "#485146" } } }
```

Supply 1 to 64 roles without pairs or harmony fields. Keep the source alias and location beside each role in your notes. The tool ranks up to three candidates by OKLab distance. Zero means equal measured colors. Equal colors can serve different purposes, and even the closest candidate may be unsuitable. Check consumers and contrast before substitution. Unresolved colors produce incomplete coverage and exit 3. A ranked result does not establish a contrast pass.

### Filter tokens by contrast

To filter color tokens for one resolved background, add a `contrast` object to the match input. Use a minimum appropriate to the role. For example, run `node scripts/color.mjs match "#888" --input tokens.json --json` with the following normal-text candidates.

```json
{
  "roles": { "soft": { "color": "#888" }, "body": { "color": "#767676" } },
  "contrast": { "background": "#fff", "minimum": 4.5 }
}
```

Here the exact color misses the target and `body` qualifies. The helper filters all resolved candidates using [unrounded ratios](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) before ranking. `contrast.excluded` counts below-target roles. `omitted` counts eligible candidates beyond the first three. A complete search with no qualifying role returns `no-match` and exit 1. Unresolved inputs return exit 3, even if some roles qualify.

Recheck the mapped role in every relevant state. For [non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), identify the information needed to recognize a component or state and the actual adjacent colors. A qualifying label alone cannot verify a checkmark or focus ring.

## Generate candidates

Use single-line role names without control characters. Provide UTF-8 JSON through `--input <file>`, or pipe it with `--input -`. The 1 MiB input, 64-role and 128-pair limits bound execution, not palette design. Unknown fields and invalid role/pair references are rejected.

For harmony exploration:

```json
{ "base": "#3366cc", "scheme": "triadic" }
```

Schemes: `monochromatic`, `analogous`, `complementary`, `split-complementary`, `triadic`. Without a scheme, a supplied base uses monochromatic. Monochromatic samples retain the base and interpolate 35% toward white/black in OKLab. Others rotate OKLCH hue by offsets recorded in the report. These are exploration conventions, not obligatory UI roles or an exact RYB wheel. Neutral bases cannot provide meaningful chromatic harmony. A hue scheme alone has no checked role pairs.

### Role input

Use this input with `check` to audit the original pair or `generate` to suggest a repair. White on `#bbbbbb` fails the specified minimum. Only the action background can change during generation.

```json
{
  "schemaVersion": 1,
  "mode": "light",
  "roles": {
    "surface": { "color": "#ffffff", "locked": true },
    "action": { "color": "#bbbbbb" },
    "actionText": { "color": "#ffffff", "locked": true }
  },
  "pairs": [
    { "foreground": "actionText", "background": "action", "minimum": 4.5 }
  ]
}
```

Keep project names and declare only needed relationships. Each pair needs an explicit minimum. Locked colors and passing roles are retained. `mode` labels context without inverting colors or creating another theme. A base/scheme may accompany roles, but harmony swatches do not automatically replace role seeds.

Unlocked failing roles are searched along a defined OKLCH lightness curve. Sampling identifies pass/fail boundaries for bounded refinement. Generated six-digit sRGB colors are checked again after mapping and serialization. The helper selects the closest passing sampled candidate in OKLab distance with stable ordering. Its report records settings and limitations. This is not a global solution or proof of brand preservation. Coupled constraints can remain unmet. This does not prove no other solution exists.

Use approved brand data first. Logo/image candidates require an available asset-reading tool. These helpers do not decode images, parse SVG/token systems or identify official brand colors. Do not give a monochrome logo an invented hue. Select sequential, diverging or categorical data palettes with appropriate data guidance/tools instead of applying brand harmonies mechanically.

## Preview and results

`--preview <new-file.html>` writes a local HTML file on request without overwriting files or loading scripts or external assets. Changed pairs show original and suggested samples with the same text and target. Locked fractional colors retain their sRGB coordinates. Compare the samples, then verify the chosen pair in the actual component when possible. Report separately what you viewed and what you only calculated.

For `generate` only, a pair can include `"sample": "Check payment status"`. Use a short representative label without private data. The preview stores it as plain text. Reports omit it. The preview uses its own typography and layout, so verify wrapping and fit in the product.

`--json` returns one report with method/version, values, checks, parameters and limits. Exit codes: 0 for completion without failed/incomplete requested checks, 1 for a failed target, 2 for input/dependency/execution errors, and 3 for incomplete checks without confirmed failure. A harmony-only `generated` report has no contrast pass. Failure plus incomplete uses exit 1 and retains both outcomes. Read the report as well as the exit code.

Applicability: [W3C contrast explanation](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html). Calculation and mapping: [Color.js](https://colorjs.io/). A helper result or library method name does not establish full WCAG conformance.
