# Interactive Learning Modules

Self-contained, offline-capable (`file://` and HTTP) multi-course interactive learning platform for data and query engineering.

## Project Layout

```text
learning_modules/
├── .agents/                                         # Project-specific AI agent rules
├── .spec/                                           # Living architecture & development specifications
├── index.html                                       # Root entry redirector -> src/index.html
└── src/
    ├── index.html                                   # Main Multi-Course Catalog
    ├── assets/
    │   ├── css/styles.css                           # Education-platform design system & tokens
    │   └── js/
    │       ├── app.js                               # Progress engine, stepper, non-spoiler quizzes, ToC
    │       └── labs.js                              # Interactive lab & simulator registry
    └── modules/
        ├── tsql-fundamentals/                       # 12-chapter T-SQL & SQL Server 2022 track
        └── fundamentals-of-data-engineering/        # 11-chapter Data Engineering lifecycle track
```

## Quick Start

- **Offline (`file://`)**: Open `src/index.html` (or root `index.html`) directly in any modern browser.
- **Local HTTP Preview**:
  ```powershell
  python -m http.server 8778 --bind 127.0.0.1
  ```
  Then browse `http://127.0.0.1:8778/src/index.html`.
