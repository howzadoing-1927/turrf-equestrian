# Terrf Equestrian

Terrf is a **phone-first equestrian storefront** for saddle pads, rugs, boots, and accessories. The primary experience is designing a saddle pad in a phone browser. Plan navigation, touch interactions, content, and performance around riders using a phone. Adapt the same experience to larger screens.

The Pad Studio follows seven steps: shape and cut, material, base colour, optional embroidery, quilting, trim, and 2D review. Dressage, All Purpose, and Jump each have illustrative Classic and Contoured cuts. Replace the outlines and sample finishes in `dist/catalog.js` and `dist/pad.js` when production templates are available.

Shape, cut, fabric, colour, quilting, and binding describe the whole pad symmetrically. Names, motifs, and uploaded logos are positioned independently on one fixed side, with the physical side unspecified. Positions and sizes use the 2D outline’s coordinate system, pending manufacturer dimensions. Saved designs and cart configurations, including cropped artwork, stay in this browser’s local storage.

## Local preview

Serve the `dist` directory with a static web server, for example `python3 -m http.server 8000 --directory dist`. Open `/#studio` for the builder. See `AGENTS.md` for the project's UI and testing conventions.

## Live site

The public site is at https://howzadoing-1927.github.io/terrf-equestrian/.

GitHub Pages serves the `dist` folder. After changing the site, commit and push `main`:

```sh
git add -A
git commit -m "Update Site source"
git push origin main
```

The GitHub Actions workflow then republishes automatically. Open `/#studio` for the Pad Studio.
