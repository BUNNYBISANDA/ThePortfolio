# Editing content

| To change | Edit |
| --- | --- |
| Name, intro, contact, education, experience, languages | `src/content/profile.ts` |
| Case studies and the project index | `src/content/projects.ts` |
| Technology → project mapping, request-tracer flows | `src/content/stack.ts` |
| CV file | replace `public/documents/Bisanda-Jayathilaka-CV.pdf` (keep the name) |
| Portrait | replace `public/images/portrait/bisanda.webp` (4:5) |

**Rule:** every statement should be supported by the CV or a repository. Omit a field rather than fill it.
`challenges`, `lessons` and `decisions` sections only appear when the data exists.

## Adding a project

- To the index: add an entry to `otherProjects`.
- As a case study: add to `projects`; the route is generated from `slug`. Add its `tone` to the theme map in `src/app/work/[slug]/page.tsx`.

Some home-page exhibit copy lives in the exhibit component itself (`src/features/projects/*Exhibit.tsx`).

## Assets you could improve

| Asset | Now | Would be better |
| --- | --- | --- |
| Portrait | studio headshot supplied by you (navy blazer) | — |
| AttendX | synthetic demonstration only | real screenshots with fictional data |
| Industrial work | synthetic demonstration only | employer-approved, anonymised visuals |
| Badminton | procedural shuttlecock and racket | match or coaching photographs you own |
| Hook Menclub | frames captured from the live site (`scripts/capture-sources.mjs`) | photographs of the real shop |
