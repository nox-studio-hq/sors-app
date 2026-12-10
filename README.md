# Sors

A tarot self-growth journal: ask a question, draw your cards, turn the reading into small steps you can check off, and look back later at whether it came true.

Web MVP (beta) by **Nox Studio**. English and Thai.

- Live: https://nox-studio-hq.github.io/sors-app/
- Stack: plain HTML/CSS/JS (no build step) + [Supabase](https://supabase.com) for sign-in, data and card images
- Card art: Sors deck (Rider–Waite–Smith tradition), stored privately in Supabase Storage — not in this repo
- Placeholder card meanings are based on A.E. Waite, *The Pictorial Key to the Tarot* (1910, public domain)

## Files
| File | What it does |
|---|---|
| `index.html` | Page shell |
| `app.js` | All screens: sign-in, onboarding, home, reading flow, journal, profile |
| `i18n.js` | English and Thai text, star signs |
| `styles.css` | Styles (mobile-first, sized for iPhone) |
| `config.js` | Public Supabase settings (safe to publish; data is protected by row level security) |
| `supabase.js` | Supabase JS client v2.120.0 (vendored) |

© Nox Studio
