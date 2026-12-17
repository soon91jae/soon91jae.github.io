# Public CV

Edit the six section .tex files here and ../bibliography/publications.bib for papers. Keep one entry per rubric item using the existing LaTeX conventions. Every push to master regenerates /cv/, /service/, /publications/ and /files/Sunjae-Kwon-CV.pdf. No personal token or Overleaf connection is required. Never add private information to this repository.

Run scripts/bibtex_to_jekyll.py from the repository root first. Then inside _cv run node render.mjs, python bibliography.py and latexmk -xelatex CV.tex. The generated bibliography and compiled files are build outputs.
