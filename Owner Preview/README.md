# Turrf owner preview

From this directory, run `python3 prepare.py` to assemble assets, the studio and a separate local stable from the sibling `dist` and `Dress Your Horse Proof` sources. Repeat after those inputs change. Files listed in `.gitignore` are generated; edit the local controller, home modules, owner CSS or preparation script instead.

Start `python3 -m http.server 8003 --bind 127.0.0.1` and visit http://127.0.0.1:8003/. Horses, drafts and saved looks are local to this browser and address. Riders can copy or share a rug request. Nothing is submitted automatically.

With the server running, run `python3 check.py`, `python3 check_extra.py` and `python3 check_rugs.py` using Python Playwright and Chrome. They use temporary browser profiles, separate from the owner's stable.

Edit `rug-catalog.js` to replace provisional fabric and lining examples. The six maps in `assets/rugs/` are ready to use. Only regenerate them when changing the photographic proof geometry or materials: `python3 rug_layers.py` (requires Pillow, NumPy, OpenCV and the sibling proof sources).
