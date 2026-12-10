# AdPulse AI design tokens

## Color palette

| Token | Value | Usage |
| --- | --- | --- |
| `color.canvas` | `#09090B` | Deep obsidian page background |
| `color.surface` | `#121216` | Cards, panels, and navigation surfaces |
| `color.border` | `#27272A` | Subtle card and control outlines |
| `color.primary` | `#6366F1` | Primary actions and selected navigation |
| `color.ai` | `#8B5CF6` | AI accents and insight treatments |
| `color.success` | `#10B981` | Live connection, success, and active states |
| `color.warning` | `#F59E0B` | Paused campaigns and warnings |
| `color.text.primary` | `#FAFAFA` | Primary labels and values |
| `color.text.secondary` | `#A1A1AA` | Supporting labels and metadata |

AI surfaces may use a restrained indigo-to-violet gradient, but maintain sufficient text contrast over the dark surface.

## Typography

- Use Cairo as the primary Arabic UI font; IBM Plex Sans Arabic is an acceptable alternative.
- Use clear hierarchy: bold page titles, medium-weight controls and labels, regular supporting copy.
- Use tabular numerals for campaign metrics and financial values where possible.
- Keep code-like platform identifiers and Latin abbreviations isolated from Arabic text to avoid bidirectional punctuation issues.

## RTL layout

- Set the document root to `lang="ar"` and `dir="rtl"`.
- Place the primary navigation on the right; align Arabic headings and labels to the right.
- Keep table columns in a deliberate RTL order and isolate Latin platform names such as Meta and Google.
- Prefer logical inline/block spacing and avoid mixing physical left/right assumptions in reusable components.
- Verify Arabic/Latin strings, currency values, percentages, and timestamps at narrow viewport widths.

## Surfaces and spacing

- Use `#121216` surfaces with a 1px `#27272A` border.
- Use consistent 8px spacing increments and restrained rounded corners.
- Reserve the strongest contrast for primary actions and important KPI values.
- Use a visible green live-status indicator with text; never communicate status by color alone.
