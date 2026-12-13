# media.iskconjuja.co.ke - files for the portal (books)

This folder is the whole media site. It is plain files, no build step.

## One-time set up (free, no card)
1. GitHub: create a new repository, for example `iskconjuja-media`. Upload everything in this folder (drag and drop on the repository page: "Add file" > "Upload files").
2. Cloudflare dashboard > Workers & Pages > Create > Pages > Connect to Git > choose `iskconjuja-media`.
   Framework: None. Build command: leave empty. Build output directory: `/` (or leave empty). Save and deploy.
3. In that Pages project > Custom domains > Set up a domain > `media.iskconjuja.co.ke`. (If iskconjuja.co.ke is on Cloudflare the DNS record is added for you.)
4. Check: open https://media.iskconjuja.co.ke/books/index.json - it shows `{"books":[]}`.

## Adding a book
Send the book file (import format, see docs/books-import-format.md) to Claude. The files come back in a `books` folder: upload that folder to the repository the same way (it replaces older files). Cloudflare republishes in about a minute. Nothing in the main site changes.
Limits on the free plan: 20,000 files per site, 25 MB per file. Each chapter is its own small file.

## Adding pictures to a book later
Pictures are added without touching the book text.
1. Put the picture files in `books/<book-slug>/img/` (for example `books/bhagavad-gita-as-it-is/img/arjuna.jpg`; keep each under 25 MB, ideally under 500 KB).
2. Create or edit `books/<book-slug>/images.json`:
   `{"items": {"Bg. 1.1": [{"f": "arjuna.jpg", "cap": "Optional caption"}], "5-12": ["other.jpg"]}}`
   A key is the verse reference as shown in the book (e.g. `Bg. 1.1`) or `section-number-text-number` counted from 0 (e.g. `5-12`).
3. A book cover: put the file in `books/<book-slug>/` and add `"cover": "cover.jpg"` to that book's entry in `books/index.json`.
The reader shows the pictures automatically, with a "Show pictures" switch for readers. Re-running the converter never removes `img/` or `images.json`.
