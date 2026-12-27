# Turrf project guidance

Turrf is a phone-first website. Design and implement each feature for a rider using a phone browser first. The saddle pad builder is the primary user journey.

- Start layouts with a narrow, single-column viewport. Add larger-screen layouts with minimum-width media queries.
- Keep the preview and its editing controls close together. Make core actions reachable by touch, with visible labels or accessible names.
- Allow browser zoom and text resizing. Account for device safe areas and the space occupied by fixed navigation.
- Check changes at small and typical portrait phone sizes. Exercise browsing the collection, changing a pad, saving it, and reopening it. Check wider layouts after the phone flow works.

## Fix history

After each batch of fixes, update `docs/fix-log.md` in plain language with what happened before, what customers see now, and what was tested or remains unverified. Share the updated guide with the owner so they can review changes without navigating the site.
