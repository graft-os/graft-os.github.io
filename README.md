# Graft website

Bilingual GitHub Pages site for the [Graft package manager](https://github.com/graft-os/graft).

- `index.html`: English
- `ko/index.html`: Korean
- `styles.css` and `app.js`: shared styles and copy controls

No build step. Run `python3 -m http.server 8000` in the repo to preview.
The homepage shows a shortened version of Graft’s `examples/cross_distro.graft`. Both locales should show the same recipe and commands.
