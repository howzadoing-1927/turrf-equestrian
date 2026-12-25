# Turrf Equestrian

Turrf is a **phone-first equestrian storefront** for saddle pads and matching ear bonnets, bell boots, boots and rugs. The current site is the Dress your horse designer in `Owner Preview`.

## Local preview

Serve `Owner Preview` and open http://127.0.0.1:8003/:

```sh
python3 -m http.server 8003 --bind 127.0.0.1 --directory "Owner Preview"
```

`dist` is a copy of that same current site, kept only because Codex hosting serves a folder named `dist`. Do not restore the older storefront into `dist`.

## Live site

The public site is at https://howzadoing-1927.github.io/turrf-equestrian/.

GitHub Pages publishes `Owner Preview`. After changing the site, commit and push `main`.
