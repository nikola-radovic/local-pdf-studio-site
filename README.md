# localpdfstudio.com

The website of [Local PDF Studio](https://chromewebstore.google.com/detail/local-pdf-studio-offline/ocfegjfhboadmbpompimnbbpegjgoded),
a free Chrome extension that edits, fills, signs, redacts and compresses PDFs
on your own computer, with no upload and no account.

Static pages built with Astro and published on GitHub Pages. The site sets no
cookies and loads nothing from other hosts except its page counter.

```sh
npm install
npm run dev        # http://localhost:4321/
npx vitest run     # builds the site and checks every page
```

`CLAUDE.md` lists every command and the rules each page keeps; `DESIGN.md`
describes the look. The fonts, Newsreader and Atkinson Hyperlegible Next, are
under the SIL Open Font License; their licences are in `public/fonts/`.
