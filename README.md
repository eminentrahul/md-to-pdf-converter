# MD → PDF Converter

Convert Markdown (`.md`) files to beautifully formatted PDF — free,
instant, and private. Everything runs in your browser; your files never
leave your device.

**Live demo:** deployed on Netlify (link added after first deploy).

## Features

- 📂 Open or drag & drop a `.md` file, or paste/type Markdown directly
- 👀 Live preview as you type
- 🎨 Three document themes — Clean, Serif, Compact
- 📄 A4 or Letter, narrow/normal/wide margins
- ⬇ One-click PDF download that matches the preview
- 🖨 Print / Save mode with selectable text and clickable links
- 🔒 No uploads, no tracking, no sign-up — conversion is 100% client-side
- ✅ Full GitHub-flavoured Markdown: tables, task lists, code blocks,
  blockquotes, images, and more

## How it works

| Piece | Library |
|-------|---------|
| Markdown → HTML | [marked](https://marked.js.org/) |
| HTML sanitising | [DOMPurify](https://github.com/cure53/DOMPurify) |
| HTML → PDF | [html2pdf.js](https://github.com/eKoopmans/html2pdf.js) (html2canvas + jsPDF) |

Plain HTML, CSS, and JavaScript — no build step, no framework.

## Run locally

```bash
git clone https://github.com/eminentrahul/md-to-pdf-converter.git
cd md-to-pdf-converter
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy

This is a static site, so it deploys anywhere for free. On
[Netlify](https://www.netlify.com/): **Add new site → Import an existing
project → GitHub → `md-to-pdf-converter`** — no build command, publish
directory is the repo root (see `netlify.toml`).

## Roadmap

- Syntax highlighting for code blocks
- Custom fonts and accent colours
- Header/footer with page numbers
- Multiple files → one combined PDF

## License

MIT — see [LICENSE](LICENSE).

Built by [Rahul Prakash](https://github.com/eminentrahul).
