# Portal Integration Notes

## Purpose

`electromation-portal` is the primary developer documentation frontend.

## Source of Content

The portal should read canonical content from:

- `developer-docs/` for engineering docs only

## Mapping Model

Document routing metadata is defined in:

- `electromation-portal/src/data/docsMap.json`

Each mapped item should include:

- Stable `id`
- User-facing `title`
- Canonical `path` (for indexing/reference)

The content loader in `electromation-portal/src/App.tsx` resolves by `id` and imports markdown as raw content for rendering.

## Integration Expectations

- Sidebar sections must reflect major canonical domains.
- Search must filter all mapped entries.
- Selecting a document must render markdown content, not placeholder text.
- Missing mappings should show clear fallback messages.
- Team and academic materials are intentionally outside the canonical engineering explorer.
