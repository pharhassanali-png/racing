# Zero-dose and under-vaccinated children in Iraq, 2000–2025 — download summary

Source: sources_iraq_zero_dose.csv (219 rows)

## Outcome
- Downloaded PDF: 82
- Downloaded HTML (full-text/landing page saved; PDF was bot-blocked): 61
- Free but not downloaded: 38
- Paid (listed Paid in your CSV; not downloaded): 38
- Total accounted: 219

## Files
- `01_downloaded_free.csv` — everything downloaded (PDF+HTML)
- `02_free_NOT_downloaded.csv` — free/OA but could not retrieve a usable PDF/HTML in this run (mostly publisher bot-blocks: BMC/Springer 503, ScienceDirect/Elsevier 403, JMIR 202, Iraqi journal sites SSL/403, Taylor & Francis, OUP)
- `03_paid_NOT_downloaded.csv` — Paid list
- `brief_free_not_downloaded.md` / `brief_paid_not_downloaded.md` — short brief lists grouped by theme
- `download_log_final.csv` — full audit log with method notes per DOI

## Method (legal OA only)
Direct publisher PDF URLs, Unpaywall OA locations, Europe PMC / PMC PDFs, OpenAlex OA PDFs, Semantic Scholar OA PDF, and PLOS printable PDFs. Paid items were not attempted through paywalls. 9 rows in your CSV had shifted columns (Access/Theme swapped) — these were corrected before processing (Nos. 6,7,13,14,18,20,21,113,178).

Note on HTML saves: where the publisher blocked PDF download but served the article HTML, the HTML was saved so you still have the full text locally.
