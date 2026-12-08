---
name: ui-ux
description: |
  UI and styling: design tokens in src/app/globals.css and their Tailwind names, the PrimeReact lara-light-blue
  theme, typography (Inter), layout widths, contrast, accessibility, motion, and visual verification at desktop
  and ~540px.

  Use when: changing anything a user sees, or needing to know which colour / class / size the app uses.

  Keywords: tailwind, tokens, globals.css, @theme, bg-surface, text-foreground, text-muted, border-border,
  primary, PrimeReact, theme, Inter, contrast, a11y, aria, focus, responsive, screenshot, reduced motion
---

# UI and UX

## Tokens (src/app/globals.css)

| Token | Tailwind | Use |
|---|---|---|
| `--color-primary` / `-dark` | `bg-primary`, `hover:bg-primary-dark`, `text-primary-dark` | actions, links (`-dark` for text on white) |
| `--color-on-primary` | `text-on-primary` | text and icons on a primary fill |
| `--color-background` | `bg-background` | page background |
| `--color-surface` | `bg-surface` | cards, header, inputs |
| `--color-foreground` | `text-foreground` | body text, headings |
| `--color-muted` | `text-muted` | secondary text |
| `--color-border` | `border-border` | dividers, card borders |
| `--color-success` / `warning` / `danger` | `text-danger` … | status, required mark |
| `--radius-card`, `--shadow-card` | `rounded-[var(--radius-card)]`, `shadow-[var(--shadow-card)]` | cards |

## The rules

1. **Colours come from tokens.** No hex values or Tailwind palette colours (`blue-500`) in components. A
   missing value becomes a token (in `:root` and `@theme inline`) first. *Why:* one place to re-theme.
2. **Every coloured surface sets background and text together** (`bg-primary text-on-primary`). Body text
   meets WCAG AA (4.5:1); large text and icons 3:1.
3. **PrimeReact for interactive controls** (Button, InputText, Password, Dropdown, Dialog, Message, Toast),
   styled by the theme; adjust with `className` / `pt`, not by overriding Prime's CSS globally. The theme is
   in `@layer primereact`; `globals.css` opens with `@layer theme, base, primereact, components, utilities;`
   and `layout.tsx` imports it **before** the theme. Keep both, or Tailwind's preflight strips Prime buttons
   and inputs.
4. **Utilities first**; page-only CSS goes in `src/styles/<feature>.css` imported by the group layout or client
   island. No inline `style={{}}` except computed values.
5. **Layout:** content width `max-w-6xl` (app) / `max-w-3xl` (prose), `px-4` gutters, mobile-first; check at
   ~540px.
6. **Accessibility:** semantic elements (`main`, `nav`, `header`, headings in order), labels tied to inputs,
   `aria-invalid` + `aria-describedby` on errors, visible focus, icons `aria-hidden` with a text label nearby.
   Motion respects `prefers-reduced-motion` (global rule in `globals.css`).
7. **Visual verification** for every UI change: dev server on 3100, screenshots at desktop width and ~540px,
   compared before/after (V006).

## Legacy and drift

None yet.

## Checklist before shipping

- [ ] No hex / palette colours added: `git diff -U0 -- src | grep -E "^\+.*(#[0-9a-fA-F]{3,8}\b|(bg|text|border)-(red|blue|green|gray|slate|zinc)-[0-9])"` is empty (except `globals.css` and `manifest.ts`)
- [ ] Background and text colour set together on coloured surfaces
- [ ] Labels, focus, aria on new controls
- [ ] Screenshots at desktop and ~540px

## Related skills

[`forms`](../forms/SKILL.md), [`coding-style`](../coding-style/SKILL.md)
