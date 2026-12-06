# Books import file (Admin > Books)

One file per book, plain JSON (UTF-8):

```json
{
  "slug": "bhagavad-gita-as-it-is",
  "title": "Bhagavad-gita As It Is",
  "author": "A.C. Bhaktivedanta Swami Prabhupada",
  "description": "optional one line",
  "source": "where the text came from",
  "items": [
    { "section": "Chapter 1: Observing the Armies", "ref": "Text 1", "sanskrit": "...", "translit": "...", "synonyms": "...", "translation": "...", "purport": "..." },
    { "section": "Preface", "heading": "Preface", "body": "plain text, blank line = new paragraph" }
  ]
}
```

- Items are shown in the order they appear in the file. Items with the same `section` are listed together (one page per section, in the order the sections first appear).
- Every field except `section` is optional. Verse books use sanskrit/translit/synonyms/translation/purport; prose books use `heading` and `body`.
- Texts must be exactly as the author gave them. A book is imported hidden; tick "Show to members" in Admin > Books when ready.
- Large books (Srimad-Bhagavatam) are fine: import one file per canto if the file gets very large (give each canto its own slug, e.g. srimad-bhagavatam-canto-1).
