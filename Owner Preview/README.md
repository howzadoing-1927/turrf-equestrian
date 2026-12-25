# Turrf current storefront

This folder is the current site. Run `python3 prepare.py` to rebuild the editor from `sources/`. Those sources belong to this preview; the older `dist` storefront and `Dress Your Horse Proof` folder are no longer used.

Start `python3 -m http.server 8003 --bind 127.0.0.1` and visit http://127.0.0.1:8003/. Horses, drafts and saved looks stay on this device.

With the server running, run `python3 check.py`, `python3 check_extra.py`, `python3 check_rugs.py` and `python3 check_pricing.py` using Python Playwright and Chrome.

The six maps in `assets/rugs/` are ready to use. Regenerate them with `python3 rug_layers.py` only when the rug geometry or materials change.
