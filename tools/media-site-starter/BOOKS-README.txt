HOW TO CONVERT THE PRABHUPADA BOOKS LIBRARY  (all on your own computer, nothing is uploaded)

1. Make the folder  C:\Users\dan\Desktop\Claude files  and unzip this zip into it. You will get  Claude files\book-tools

2. Open PowerShell and check Python:   python --version
   If it says "not found":  winget install Python.Python.3.12   then close and reopen PowerShell.

3. TEST on one book first (takes seconds):
   cd "C:\Users\dan\Desktop\Claude files\book-tools"
   python convert_vedabase.py "C:\Users\dan\Downloads\Prabhupada books library" "C:\Users\dan\Desktop\Claude files\media-books" --only Bhagavad-gita

4. Open  C:\Users\dan\Desktop\Claude files\media-books\report.txt  and send it to Claude (attach it).
   Also send the file  media-books\books\bhagavad-gita-as-it-is\book.json  if you like (small).

5. When Claude says it is correct, run the same command WITHOUT  --only ...  to convert everything (a few minutes).

Nothing in your Downloads folder is changed. The finished files appear in  Claude files\media-books\books

ADDING SRI NAMAMRTA (a compilation; it appears on its own shelf, "Compilations", in the library)
Run this AFTER the full conversion above (same media-books folder; it adds itself to the library list):
   cd "C:\Users\dan\Desktop\Claude files\book-tools"
   python convert_namamrta.py Sri_Namamrta.txt "C:\Users\dan\Desktop\Claude files\media-books"
It should say: sri-namamrta: 127 sections, 891 texts.   Then upload the media-books\books folder to GitHub Desktop as before.
