"use strict";

const editor = document.getElementById("editor");
const preview = document.getElementById("preview");
const fileInput = document.getElementById("fileInput");
const fileNameLabel = document.getElementById("fileName");
const wordCountLabel = document.getElementById("wordCount");
const pdfNameInput = document.getElementById("pdfName");
const themeSelect = document.getElementById("themeSelect");
const pageSelect = document.getElementById("pageSelect");
const marginSelect = document.getElementById("marginSelect");
const downloadBtn = document.getElementById("downloadBtn");
const printBtn = document.getElementById("printBtn");
const dropZone = document.getElementById("dropZone");
const statusHint = document.getElementById("statusHint");

const SAMPLE = `# Project Proposal

Convert **Markdown** to a polished **PDF** in seconds — no uploads,
no sign-up, everything happens *in your browser*.

## Why Markdown?

- Write once, publish everywhere
- Clean diffs in Git
- Readable even without rendering

## Feature checklist

- [x] Headings, lists and task lists
- [x] Tables, code blocks and quotes
- [ ] Your next great document

## A quick table

| Format   | Editable | Print-ready |
|----------|----------|-------------|
| Markdown | Yes      | No          |
| PDF      | No       | Yes         |

## Code stays readable

\`\`\`swift
func greet(_ name: String) -> String {
    "Hello, \\(name)! 👋"
}
\`\`\`

> "Simplicity is the soul of efficiency." — Austin Freeman

---

Made with the [MD → PDF Converter](https://github.com/eminentrahul/md-to-pdf-converter).
`;

let loadedFileBaseName = "";

function sanitizeFileName(name) {
  const cleaned = (name || "document")
    .replace(/[\\/:*?"<>|]+/g, " ")
    .replace(/\s+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return cleaned || "document";
}

function titleFromMarkdown(markdown) {
  const match = markdown.match(/^#\s+(.+)$/m);
  if (!match) return "";
  return match[1].replace(/[*_`~[\]()#]/g, "").trim();
}

function render() {
  const markdown = editor.value;
  if (!markdown.trim()) {
    preview.innerHTML =
      '<p class="empty-note">Your formatted document will appear here.<br/>Paste Markdown on the left, drop a .md file, or load the sample.</p>';
  } else if (window.marked && window.DOMPurify) {
    const rawHtml = window.marked.parse(markdown, { breaks: false, gfm: true });
    preview.innerHTML = window.DOMPurify.sanitize(rawHtml);
  } else {
    preview.textContent = markdown;
  }

  const words = markdown.trim() ? markdown.trim().split(/\s+/).length : 0;
  wordCountLabel.textContent = `${words.toLocaleString()} words · ${markdown.length.toLocaleString()} characters`;

  // Keep the PDF name in sync until the user edits it manually.
  if (!pdfNameInput.dataset.userEdited) {
    pdfNameInput.value = sanitizeFileName(loadedFileBaseName || titleFromMarkdown(markdown) || "document");
  }
}

function loadMarkdown(text, sourceName) {
  editor.value = text;
  loadedFileBaseName = sourceName ? sourceName.replace(/\.(md|markdown|mdown|txt)$/i, "") : "";
  fileNameLabel.textContent = sourceName ? `Loaded: ${sourceName}` : "No file loaded — typing mode";
  delete pdfNameInput.dataset.userEdited;
  render();
}

async function handleFile(file) {
  if (!file) return;
  const text = await file.text();
  loadMarkdown(text, file.name);
  statusHint.textContent = `Loaded “${file.name}”. Pick a theme, then download your PDF.`;
}

editor.addEventListener("input", render);
pdfNameInput.addEventListener("input", () => { pdfNameInput.dataset.userEdited = "1"; });

fileInput.addEventListener("change", () => {
  handleFile(fileInput.files[0]);
  fileInput.value = "";
});

document.getElementById("sampleBtn").addEventListener("click", () => loadMarkdown(SAMPLE, "sample.md"));
document.getElementById("clearBtn").addEventListener("click", () => loadMarkdown("", ""));

themeSelect.addEventListener("change", () => {
  preview.className = `doc theme-${themeSelect.value}`;
});

// Drag & drop anywhere on the editor panel
["dragenter", "dragover"].forEach((eventName) =>
  dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropZone.classList.add("dragging");
  })
);
["dragleave", "drop"].forEach((eventName) =>
  dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropZone.classList.remove("dragging");
  })
);
dropZone.addEventListener("drop", (event) => {
  const file = event.dataTransfer.files && event.dataTransfer.files[0];
  handleFile(file);
});

downloadBtn.addEventListener("click", async () => {
  if (!editor.value.trim()) {
    statusHint.textContent = "Add some Markdown first — or load the sample to try it out.";
    editor.focus();
    return;
  }
  if (!window.html2pdf) {
    statusHint.textContent = "PDF engine still loading — try again in a moment, or use Print / Save.";
    return;
  }

  const fileName = `${sanitizeFileName(pdfNameInput.value)}.pdf`;
  const marginMm = Number(marginSelect.value);
  downloadBtn.disabled = true;
  downloadBtn.textContent = "Rendering PDF…";
  statusHint.textContent = "Rendering your PDF…";

  try {
    await window.html2pdf()
      .set({
        margin: marginMm,
        filename: fileName,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, letterRendering: true },
        jsPDF: { unit: "mm", format: pageSelect.value, orientation: "portrait" },
        pagebreak: { mode: ["css", "legacy"] },
      })
      .from(preview)
      .save();
    statusHint.textContent = `Done — “${fileName}” downloaded. 🎉`;
  } catch (error) {
    console.error(error);
    statusHint.textContent = "Download hit a snag. Try Print / Save instead — it produces the same document.";
  } finally {
    downloadBtn.disabled = false;
    downloadBtn.textContent = "⬇ Download PDF";
  }
});

printBtn.addEventListener("click", () => {
  if (!editor.value.trim()) {
    statusHint.textContent = "Add some Markdown first — or load the sample to try it out.";
    editor.focus();
    return;
  }
  // Apply chosen page size/margins to the print dialog.
  const size = pageSelect.value === "letter" ? "letter" : "A4";
  const style = document.createElement("style");
  style.id = "print-page-style";
  style.textContent = `@page { size: ${size}; margin: ${marginSelect.value}mm; }`;
  document.getElementById("print-page-style")?.remove();
  document.head.appendChild(style);

  const previousTitle = document.title;
  document.title = sanitizeFileName(pdfNameInput.value);
  window.print();
  document.title = previousTitle;
});

// Start with the sample so the preview shows what the tool can do.
loadMarkdown(SAMPLE, "sample.md");
