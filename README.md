# FileSure – Company Explorer

A responsive company-search application that helps users explore and filter Indian company records using registered company names, previous names, and Corporate Identification Numbers (CIN).

Built as part of the **FileSure Junior Full Stack Developer take-home assignment**.

## Overview

FileSure Company Explorer provides a simple and intuitive interface for searching through a dataset of 600 fictional Indian companies.

Users can search while typing, find companies using partial or approximate queries, and narrow results using state and company-status filters.

## Features

### Smart Search
- Real-time search that updates with every keystroke.
- Search by registered company name.
- Search by previous company name.
- Search by full or partial CIN.
- Case-insensitive search.
- Fuzzy matching for spelling mistakes when nothing matches exactly or partially.
- Prioritizes exact matches over partial and approximate matches.
- Asks for at least 2 letters or numbers before searching.
- Preserves separate records for companies with similar names.

### Filters
- Filter companies by state.
- Filter by company registration status.
- Combine search queries with multiple filters.
- Clear individual filters or reset all filters.

### User Interface
- Responsive design for desktop, tablet, and mobile.
- FileSure branded interface and logo.
- Company cards displaying key company information.
- Status indicators for different company statuses.
- Loading and error states.
- Helpful empty states when no results are found.

## Technology Stack

| Technology | Purpose |
|---|---|
| React | Component-based UI |
| TypeScript | Type safety |
| Vite | Development server and build tool |
| Tailwind CSS | Responsive styling |
| Fuse.js | Fuzzy search |
| PapaParse | CSV parsing |
| Lucide React | Icons |

## Dataset

The application uses a CSV dataset containing **600 fictional Indian company records**.

The dataset is located at:

`public/data/companies.csv`

### Dataset fields

| Field | Description |
|---|---|
| company_number | Corporate Identification Number (CIN) |
| name | Registered company name |
| old_name | Previous company name, if available |
| state | Registered state |
| incorporated | Date of incorporation |
| status | Company registration status |
| paid_up_capital_inr | Paid-up capital in INR |

The dataset is loaded from the public directory when the application starts.

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js (a version compatible with the installed Vite release)
- npm
- Git

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
```

### 2. Navigate to the project

```bash
cd filesure-company-explorer
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

Open the local URL displayed in your terminal, usually:

`http://localhost:5173`

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Runs TypeScript checks and creates a production build |
| `npm run preview` | Previews the production build |
| `npm run lint` | Runs Oxlint |
| `npm test` | Runs the search tests |

## Project Structure

```text
filesure-company-explorer/
│
├── public/
│   ├── data/
│   │   └── companies.csv
│   ├── filesure-logo.webp
│   └── favicon.svg
│
├── src/
│   ├── components/
│   │   ├── company/
│   │   ├── layout/
│   │   ├── search/
│   │   └── ui/
│   │
│   ├── hooks/
│   │   └── useCompanySearch.ts
│   │
│   ├── lib/
│   │   ├── companyData.ts
│   │   ├── csvParser.ts
│   │   ├── search.ts
│   │   └── search.test.ts
│   │
│   ├── types/
│   │   └── company.ts
│   │
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
│
├── index.html
├── package.json
├── package-lock.json
└── vite.config.ts
```

## Search Implementation

The search functionality uses a combination of normalized text matching and Fuse.js fuzzy search.

The search process prioritizes:

1. Exact CIN matches.
2. Exact registered company name matches.
3. Exact previous company name matches.
4. Partial registered-name matches, and partial CIN matches for input containing a digit.
5. Partial previous-name matches.
6. Fuzzy matches using Fuse.js (4+ characters, only when nothing above matched). A full or partly typed name (8+ characters) with one or two typos shows only the closest names.

If any name matches exactly, only exact CIN and name matches are shown. Empty input lists all companies.

Search results are recalculated synchronously whenever the search query or filters change. No search button or debounce delay is required.

State and company status are applied as filters rather than searchable fields.

## Deployment

The project can be deployed using Vercel.

1. Push the project to a public GitHub repository.
2. Log in to [Vercel](https://vercel.com/).
3. Import the GitHub repository.
4. Select Vite as the framework preset.
5. Use the following build settings:

| Setting | Value |
|---|---|
| Framework | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Install Command | `npm install` |

6. Deploy the application.

After deployment, test the public URL on both desktop and mobile devices.

## Future Improvements

- Add pagination or virtualized rendering for larger datasets.
- Add sorting by company name, incorporation date, and paid-up capital.
- Highlight matched text in search results.
- Support exporting filtered search results.

## Important Note

This project uses a fictional company dataset supplied for the take-home assignment. It is an educational and demonstration application and is not connected to a live government company registry.

## Author

**Manisha Choudhary**

B.Tech – Computer Science and Engineering

- GitHub: [manishaa15-07](https://github.com/manishaa15-07)
- LinkedIn: [Manisha Choudhary](https://www.linkedin.com/in/manisha-choudhary-71ba5828b/)