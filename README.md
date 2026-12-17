# Resume Creator

A free static browser-based resume editor for any role. No accounts, server, AI API, subscription, telemetry or payment integration. The public repository contains application code and original templates, never a candidate's resume.

- Import text-based PDF, DOCX, TXT or an editable JSON draft. Best-effort parsing, review original text and fields. Scanned PDFs need manual text/OCR beforehand.
- Manual editor with personal details, summary, skills, education, employment, internships, projects, certifications, achievements, languages and additional information.
- Six original single-column templates (three fresher, three experienced); download the selected blank Word template or filled Word/PDF. All templates are included locally in app.js.
- Local completeness checks and exact-word job-description comparison; no external employer ATS score or guaranteed acceptance. Requested-change suggestions are rule-based, not generative AI.
- Save a local draft explicitly or download JSON. Clear draft removes stored data. Browser print > Save as PDF, turn off browser headers/footers.
- PDF.js and fflate are vendored locally (see license files). No CDN or runtime external API needed.

## Run locally

Download this repository, unzip, and from its directory run `python3 -m http.server 8000`. Open http://localhost:8000. Alternatively deploy the root as a static Cloudflare Pages or GitHub Pages site. No build command needed. The local version works without internet after downloading the source, provided a browser and local HTTP server are available.

Hosting services' free-tier policies may change; source can always be served locally. PDF imports cannot reliably preserve layout or read image-only scans. Verify imported information. Do not invent accomplishments or add unsupported skills.

## Download validation

Required: name, target role, email, phone, summary, skills and education. Experienced candidates must also enter professional experience. Location is optional. Optional sections may be left blank, but if filled must meet the displayed field-specific character limits. Email syntax and phone digit count are checked. All four download controls (including blank templates and editable draft exports) remain disabled until the resume is valid. The local-only draft save is available while editing. Imported text is not silently truncated.
