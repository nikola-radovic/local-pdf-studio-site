# Privacy Policy for Local PDF Studio

**Effective date:** 2026-04-19
**Last updated:** 2026-12-19
**Published at:** <https://localpdfstudio.com/privacy/>

Local PDF Studio ("the Extension") is a client-side PDF manipulation tool that runs entirely inside your browser. This policy explains what data the Extension handles, where it is stored, and the only external service it contacts.

## Summary

- The Extension does **not** collect, transmit, sell, or share any personal information or document content.
- Every PDF you open and every annotation you draw is processed **locally on your device**.
- The developer operates **no servers, no analytics, no telemetry, and no advertising**.
- By default the Extension makes **no outbound network requests**. The only requests it can make are ones you trigger yourself — opening a PDF link or clipping an image — and none of them goes to the developer or to a third party.
- If you turn on the optional **"Use Studio for all PDFs"** setting, the Extension downloads the PDF you navigated to (and only that PDF) on your own device, using your own browser session. That file is never sent anywhere else.

## 1. Data We Collect

**None.** The developer of Local PDF Studio does not collect, receive, or have access to any user data of any kind. There is no account system, no login, no usage tracking, and no error reporting service.

## 2. Data Stored on Your Device

The Extension stores the following data **locally in your browser's IndexedDB**, on your own device only. It is never transmitted off the device.

| Data                                                                                                                    | Purpose                                                                                                                                                      | Location                           |
| ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------- |
| PDF files you open or import                                                                                            | To allow you to view and edit them and to auto-save your session. A file that arrived password-protected is never auto-saved, so no unprotected copy is kept | Browser IndexedDB                  |
| Annotations, drawings, highlights, text, signatures, placed images, watermarks, form entries, table-of-contents entries | To persist your edits across sessions                                                                                                                        | Browser IndexedDB                  |
| Session / undo history                                                                                                  | To support undo, redo, and crash recovery                                                                                                                    | Browser IndexedDB                  |
| User preferences (tool settings, theme, and the initials and date format you set for Fill's Initials and Date stamps)   | To remember your UI choices, and to stamp your initials and the date as you set them                                                                         | Browser `localStorage` / IndexedDB |
| Your saved details (name, address, phone, email, tax ID and IBAN), if you save them in Fill's **Fill from my details**  | To fill a form with them when you click Fill. A form you fill keeps the values written into it in its auto-saved session, as anything you type does          | Browser `localStorage`             |
| How many files you have saved or exported, when the first was, and your answer to the rating question                   | To ask at most twice, and not before your second saved or exported file, whether you would rate the Extension on the Chrome Web Store                        | Browser `localStorage`             |

You can delete this data at any time by removing the Extension, clearing its site data from `chrome://extensions`, or clearing your browser's storage.

Invoices you create are kept in memory only while the invoice editor is open, and are not stored in the browser; an invoice you open in the editor is saved like any other PDF. Every invoice PDF you download carries a copy of its fields and logo inside the file, so that **Load invoice** can fill the editor back in from it. That copy stays in the file, and goes wherever you send the file.

### 2.1 Optional: "Use my installed fonts"

Settings → Editor contains an opt-in switch, off by default. When you turn it on, Chrome asks whether Local PDF Studio may use the fonts installed on your computer. If you allow it:

- When **Edit text** needs a character that the document's own font cannot draw, the Extension looks for your installed copy of that font in the list Chrome gives it, and reads only that font's file, on your device.
- The characters your edit draws are embedded in the PDF as a subset of that font, as PDF editors embed fonts: their outlines, with the font's names and letter widths, and none of its other data. That part of the font goes wherever you send the file. A font whose licence does not allow embedding is never used.
- The list of your fonts and the font files are not stored by the Extension and are never sent anywhere.

You can turn the switch off at any time. Chrome keeps its own answer, which you can change in Chrome's site settings for the Extension (Fonts).

### 2.2 Batch recipes

**Batch recipes** on the home screen reads the PDFs you drop on it, on your device, and writes the results into the folder you pick, or into one ZIP that your browser downloads. Chrome asks whether Local PDF Studio may save into that folder. The Extension only checks which file names the folder already uses and writes new files beside them; it never opens or replaces the files already there. Nothing of the files, the folder or the recipe is stored: none of the files is opened in the viewer, auto-saved or listed in Recent files, and a password typed for **Protect** is kept only while the dialog is open.

### 2.3 Fill from a spreadsheet

**Fill from a spreadsheet** on the home screen reads the PDF form and the CSV file you drop on it, on your device, and writes one filled copy of the form per row of the CSV into the folder you pick, or into one ZIP that your browser downloads, as Batch recipes does (Section 2.2). Nothing of the form, the CSV file, the people or values in it, the choice of columns or the folder is stored: none of the files is opened in the viewer, auto-saved or listed in Recent files, and the dialog forgets all of them when it closes. A form's password is asked for by the app's own prompt and kept only while the form is read; the filled copies carry no password.

## 3. Outbound Network Connections

By default the Extension makes **no outbound network connections**, because it contains no code that contacts the developer, an analytics service, or any other server on its own. It requests no host permissions at install time. Its Content Security Policy forbids loading or executing remote code (`script-src 'self'`). Text recognition (OCR) is no exception: the recognition engine and its language models (English, Spanish, Portuguese, French, German, Italian, Russian, and Serbian in Latin and Cyrillic) are packaged inside the Extension and load from it, so recognizing the text of a scan downloads nothing and sends nothing. The language you last picked for text recognition is kept in `localStorage` with your other preferences. The only network requests it can ever make are the ones you trigger yourself, described in Sections 3.1 and 3.2 — fetching a PDF link or an image you chose — and each one starts from something you did: opening a PDF link with the redirect toggle on, or choosing an entry in the right-click menu. Translation (Section 3.3) runs on Chrome's own on-device model; the Extension sends no text anywhere, and the one download involved is made by Chrome, not by Extension code. So does **Ask this document** (Section 3.4). **Read aloud** (Section 3.5) speaks only with voices Chrome marks as running on your computer.

### 3.1 Optional: "Use Studio for all PDFs"

Settings → Browser contains an opt-in toggle that makes the Extension open web links ending in `.pdf` instead of Chrome's built-in PDF viewer. When you turn it on:

- Chrome asks you to grant the Extension permission to "Read and change all your data on all websites" (`<all_urls>`). This permission is required for the Extension to redirect PDF URLs; it is **not** used to read, record, or modify any other page.
- When you open a `.pdf` link, the Extension's background worker fetches **that URL only**, on your device, with the same cookies your browser would have sent. The bytes are stored in the Extension's IndexedDB and handed to the viewer, exactly as if you had dragged the file in.
- No URL, file, or metadata is sent to the developer or any third party.

You can turn the toggle off at any time; the permission can also be revoked from `chrome://extensions`, which disables the feature automatically.

### 3.2 Right-click menu

The Extension adds four entries to the right-click menu on web pages. They run only when you click them:

- **Open in Local PDF Studio** (on `.pdf` links) asks Chrome for permission to read that link's origin, then fetches **that URL only**, exactly as described in 3.1.
- **Append image as page** (on images) downloads **that image only**. If the image's host blocks the download, the Extension reads the image from the page you right-clicked, using Chrome's one-time `activeTab` grant for that click. It does not read anything else on the page.
- **Add selection as note** (on selected text) uses the text Chrome already includes in the click event, plus the page title and URL for attribution. No request is made.
- **Fit a PDF for an upload on this page** (on web pages) uses Chrome's one-time `activeTab` grant for that click to read, from the page you right-clicked and its frames of the same web address origin, their file upload fields only: for each, the file types it accepts, whether it takes several files, its name, and the text the page ties to it (its label, description and title), to find the size it asks for. It first checks, through Chrome's tab information, that the tab still shows the site you right-clicked, and refuses otherwise. To choose which frames to read, it then asks every frame of the tab that Chrome lets it into for two things only, its web address origin and how many file fields it holds; a frame from another site (reachable only if you have given Studio access to that site) is never read further, and nothing from it is kept or shown. It reads nothing else on the page. The tab's address, title and number wait in Chrome's session memory (cleared when Chrome closes) for the Studio tab it opens. When you press **Put it in the upload field**, it writes the one PDF you chose, fitted on your device, into the field you picked, and nothing else. No request is made; the file reaches the website only when you send the website's own form.

The result of the first three is stored in the Extension's IndexedDB "inbox" on your device until the app consumes it (unconsumed items are discarded after 24 hours). Nothing is sent anywhere.

### 3.3 Translate

**Translate** in the Document menu translates the open PDF with the translation model built into Chrome (Chrome 138 and later). The text of your document is handed to Chrome's on-device Translator API on your computer and never leaves it; the Extension contacts no translation service and ships no model of its own.

- The first time you translate into a language, **Chrome** may download that language's pack from Google, in the same way it does for its own "Translate this page" feature. That download is started by your click, performed and stored by Chrome outside the Extension, and it carries none of your document's text. Once a pack is installed, translation works offline.
- If you see a banner offering a translation, the Extension has only run Chrome's on-device language detector over the first page's text; nothing is sent anywhere. You can turn the offer off in Settings → Editor → "Offer to translate".
- The translated PDF is produced on your device and saved only where you choose to download it. The language you last translated into is kept in `localStorage` with your other preferences.

### 3.4 Ask this document

Settings → Editor contains an opt-in switch, off by default; until you turn it on, nothing in the Extension offers the feature. Once it is on, **Ask this document** in the Document menu answers a question you type about the open PDF with the language model built into Chrome (Chrome 138 and later), on your computer.

- Your question and the text of the document's pages are handed to Chrome's on-device `LanguageModel` API and never leave your computer. The Extension contacts no AI service, has no cloud fallback and ships no model of its own.
- An answer shows only passages of your document: the ones the model points to, found word for word on the pages and marked there. Nothing the model writes in its own words is shown.
- The first time you ask, **Chrome** may download its built-in model from Google. Its exact size may vary as Chrome updates the model; to determine the current size, visit `chrome://on-device-internals`. Chrome requires at least 22 GB of free space on the volume that contains your Chrome profile. That download is started by your click, performed and stored by Chrome outside the Extension, and it carries none of your document's text and not your question. Chrome keeps the model under its own setting (Chrome settings → AI → On-device AI); turning Ask this document off does not remove it. Once the model is installed, questions work offline.
- Questions and answers are kept in memory only while the document is open, and are never stored. The switch is kept in `localStorage` with your other preferences.

### 3.5 Read aloud

**Read aloud**, in the side reader, reads the open PDF aloud with the speech voices installed on your computer, through Chrome's speech synthesis (`speechSynthesis`).

- Only voices Chrome marks as running on your device are offered or used. Chrome's own Google voices, which send the text they read to Google, are never offered and never used.
- The text of the page being read goes, a sentence at a time, to the voice you picked, and nowhere else: for your computer's own voices, its speech engine. A voice added by another extension you installed (Chrome warns, when you install one, that it can read all text spoken with synthesized speech) receives the text it reads; whether such a voice runs on your device is what that extension tells Chrome.
- The voice and speed you pick are kept in `localStorage` with your other preferences. Nothing about the reading itself (the sentence, where it stopped) is stored; the page it turns to is saved with the document, as any page you turn to.

## 4. Data Sharing

The developer does not share user data with any third party, because the developer does not collect any user data.

No third party is involved in the operation of the Extension.

## 5. Limited Use

The Extension's use of any data it handles is limited to providing and improving its single, user-facing purpose: local, client-side PDF viewing and editing. Specifically:

- User data is **not** used or transferred for serving advertisements, including personalized or retargeted ads.
- User data is **not** sold to advertising platforms, data brokers, or any third party.
- User data is **not** used to determine creditworthiness or for lending purposes.
- The Extension does **not** collect browsing history or activity from other tabs.
- No human — including the developer — has access to any user data, because no user data ever leaves your device.

## 6. Chrome Permissions

None of the Extension's permissions is used to collect or transmit user data.

- **`unlimitedStorage`** — Allows the browser to store large PDFs and session state in IndexedDB without being automatically evicted when disk space is low.
- **`storage`** — Remembers whether "Use Studio for all PDFs" is switched on, and keeps in Chrome's session memory, until Chrome closes, which tab an upload you right-clicked came from (Section 3.2).
- **`declarativeNetRequestWithHostAccess`** — Powers the opt-in redirect of `.pdf` links (Section 3.1). Inactive until host access is granted.
- **`contextMenus`** — Adds the right-click entries described in Section 3.2, plus an "Open side reader" entry on the Extension's own toolbar icon.
- **`sidePanel`** — Displays the side reader, a panel that shows the same locally stored session as the main viewer. It does not read or access any web page content.
- **`activeTab`** and **`scripting`** — Used only by "Append image as page" and "Fit a PDF for an upload on this page", only for the tab you right-clicked: to read that image when its host blocks a direct download, or to read that page's file upload fields and put the PDF you chose into one of them.
- **Optional host access (`<all_urls>`)** — Never requested at install. Asked for when you enable the redirect toggle, or per-origin when you open a link via the right-click menu.
- **Installed fonts** — Not a permission the Extension declares. Chrome asks for it only if you turn on "Use my installed fonts", and it is used only as described in Section 2.1.
- **A folder you pick** — Not a permission the Extension declares. Chrome asks for it when you pick a folder in **Batch recipes** or **Fill from a spreadsheet**, for that folder only, and it is used only as described in Sections 2.2 and 2.3.

## 7. Children's Privacy

The Extension is not directed at children under 13 and does not knowingly collect information from anyone.

## 8. Security

- **In transit:** The only outbound connections the Extension makes (see Section 3) are the fetches you trigger yourself, and they are performed over HTTPS wherever the URL you chose is an HTTPS one. No connection is ever opened to the developer or to a third-party service, because the Extension contains no code that addresses one.
- **At rest:** User data (PDFs, annotations, signatures, history, preferences, saved details) is stored in your browser's local IndexedDB and `localStorage` and is protected by your operating system user account and browser profile security. The data never leaves your device, so it cannot be intercepted by the developer or any third party.

## 9. Changes to This Policy

This policy is published at <https://localpdfstudio.com/privacy/>. If it changes in any material way, the updated version will be published at that same URL, with a new "Last updated" date. Continued use of the Extension after an update constitutes acceptance of the revised policy.

## 10. Contact

Questions about this policy can be sent to:

**Nikola Radović**
Email: [localpdfstudio@gmail.com](mailto:localpdfstudio@gmail.com)
