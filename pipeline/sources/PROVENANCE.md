# Manual transcription provenance

`annual_report_2025_protests.csv` was transcribed by hand from the
**WCAD 2025 Annual Report** (PDF, 47 pages), retrieved 2026-08-21 from
https://www.wcad.org/wp-content/uploads/2025/11/Annual-Report-2025.pdf
and stored at `dashboard/data/raw/Annual-Report-2025.pdf`.

Each row records the page number and table heading the figure came from.
`pipeline/build.py` re-extracts the PDF text with pdfplumber and checks that
every transcribed value appears (comma-formatted) on the cited page, so a
transcription typo fails the build.

Tables used:

| Page | Table heading | Metrics |
|---|---|---|
| 23 | General Appeal Statistics | notices, total_protests |
| 23 | Protest by Appellant Type | owner_filed, agent_filed |
| 23 | Protest By Property Type | residential, commercial, bpp, land, agricultural, exemptions |
| 23 | Scheduling | informal_hearings |
| 24 | Appraisal Review Board (ARB) | arb_hearings, arb_value_change, arb_no_change |
| 25 | Property Appeals Results | non_online, online, settlement_offers |
| 26 | Website Statistics — "Protests - Agent Portal Site*" | agent_portal_filings (2025 only) |

Page 25 text, quoted: "For 2025, with the implementation of an WCAD Agent
Portal with online protest filing available exclusively for tax agents,
online protest counts increased significantly and influenced a decrease in
non-online protest filing." and "The settlement offer count represents
where the appellant accepted and closed out appeal online".
