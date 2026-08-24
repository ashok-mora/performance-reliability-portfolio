# App engineering

- App Router, server components by default, client components only for interactivity (labs, header sheet, contact form).
- Preserve accessibility: skip link, labels, keyboard sliders, sensible contrast on the dark theme.
- Metadata and JSON-LD belong in layouts/pages, not in client components.
- Do not regress Core Web Vitals with huge client graphs. Keep visualizations SVG/CSS unless a library is justified.
