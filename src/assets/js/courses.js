/* Single Source of Truth: Course & Chapter Manifest
 * Classic script (file:// compatible, zero build dependencies).
 */
(function () {
  "use strict";

  const COURSES = [
  {
    "id": "tsql-fundamentals",
    "title": "T-SQL Fundamentals",
    "icon": "db",
    "storageKey": "tsql4e_progress_v1",
    "totalChapters": 10,
    "chapters": [
      {
        "id": "ch01",
        "num": 1,
        "title": "Module 1: Querying Your First Table",
        "estMinutes": 42,
        "exerciseCount": 0,
        "quizCount": 6,
        "nav": [
          {
            "id": "unit-1-1",
            "href": "01-tables-rows-and-select.html",
            "label": "1.1 Tables, Rows, and Your First SELECT",
            "crumb": "1.1 First SELECT",
            "pageLabel": "M01 · 1.1"
          },
          {
            "id": "unit-1-2",
            "href": "02-filtering-with-where.html",
            "label": "1.2 Filtering Rows with WHERE",
            "crumb": "1.2 WHERE",
            "pageLabel": "M01 · 1.2"
          },
          {
            "id": "unit-1-3",
            "href": "03-aliases-expressions-and-distinct.html",
            "label": "1.3 Aliases, Expressions, and DISTINCT",
            "crumb": "1.3 Aliases & DISTINCT",
            "pageLabel": "M01 · 1.3"
          },
          {
            "id": "unit-1-4",
            "href": "04-ordering-results.html",
            "label": "1.4 Ordering Results with ORDER BY",
            "crumb": "1.4 ORDER BY",
            "pageLabel": "M01 · 1.4"
          },
          {
            "id": "quiz-practice",
            "href": "05-quiz-and-practice.html",
            "label": "1.5 Knowledge Check",
            "crumb": "Knowledge Check",
            "pageLabel": "M01 · 1.5"
          }
        ]
      },
      {
        "id": "ch02",
        "num": 2,
        "title": "Module 2: Filtering, Expressions, and Conditional Logic",
        "estMinutes": 54,
        "exerciseCount": 0,
        "quizCount": 6,
        "nav": [
          {
            "id": "unit-2-1",
            "href": "01-compound-filters.html",
            "label": "2.1 Compound Filters (AND, OR, NOT)",
            "crumb": "2.1 Compound Filters",
            "pageLabel": "M02 · 2.1"
          },
          {
            "id": "unit-2-2",
            "href": "02-shorthand-filters.html",
            "label": "2.2 Shorthand Filters (IN, BETWEEN, LIKE)",
            "crumb": "2.2 IN, BETWEEN, LIKE",
            "pageLabel": "M02 · 2.2"
          },
          {
            "id": "unit-2-3",
            "href": "03-arithmetic-and-expressions.html",
            "label": "2.3 Arithmetic, Expressions, and GREATEST / LEAST",
            "crumb": "2.3 Expressions",
            "pageLabel": "M02 · 2.3"
          },
          {
            "id": "unit-2-4",
            "href": "04-conditional-logic-case.html",
            "label": "2.4 Conditional Logic (CASE, IIF, CHOOSE)",
            "crumb": "2.4 CASE & Helpers",
            "pageLabel": "M02 · 2.4"
          },
          {
            "id": "unit-2-5",
            "href": "05-controlling-result-sets.html",
            "label": "2.5 Controlling Result Sets (TOP & OFFSET-FETCH)",
            "crumb": "2.5 TOP & Pagination",
            "pageLabel": "M02 · 2.5"
          },
          {
            "id": "quiz-practice",
            "href": "06-quiz-and-exercises.html",
            "label": "2.6 Knowledge Check",
            "crumb": "Knowledge Check",
            "pageLabel": "M02 · 2.6"
          }
        ]
      },
      {
        "id": "ch03",
        "num": 3,
        "title": "Module 3: Understanding NULL",
        "estMinutes": 48,
        "exerciseCount": 0,
        "quizCount": 6,
        "nav": [
          {
            "id": "unit-3-1",
            "href": "01-why-null-breaks-equality.html",
            "label": "3.1 Why = NULL Returns Zero Rows",
            "crumb": "3.1 = NULL & IS NULL",
            "pageLabel": "M03 · 3.1"
          },
          {
            "id": "unit-3-2",
            "href": "02-three-valued-logic.html",
            "label": "3.2 Three-Valued Logic",
            "crumb": "3.2 Three-Valued Logic",
            "pageLabel": "M03 · 3.2"
          },
          {
            "id": "unit-3-3",
            "href": "03-replacing-and-comparing-nulls.html",
            "label": "3.3 Replacing and Comparing NULLs",
            "crumb": "3.3 COALESCE & NULLIF",
            "pageLabel": "M03 · 3.3"
          },
          {
            "id": "unit-3-4",
            "href": "04-null-in-grouping-sorting-constraints.html",
            "label": "3.4 NULL in Grouping, Sorting, and Constraints",
            "crumb": "3.4 Grouping & Constraints",
            "pageLabel": "M03 · 3.4"
          },
          {
            "id": "quiz-practice",
            "href": "05-quiz-and-practice.html",
            "label": "3.5 Knowledge Check",
            "crumb": "Knowledge Check",
            "pageLabel": "M03 · 3.5"
          }
        ]
      }
    ]
  },
  {
    "id": "fundamentals-of-data-engineering",
    "title": "Fundamentals of Data Engineering",
    "icon": "layers",
    "storageKey": "fde1e_progress_v1",
    "totalChapters": 11,
    "chapters": [
      {
        "id": "ch01",
        "num": 1,
        "title": "Chapter 1: Data Engineering Described",
        "estMinutes": 40,
        "exerciseCount": 5,
        "quizCount": 8,
        "nav": [
          {
            "id": "unit-1-1",
            "href": "01-definition-evolution-and-data-science.html",
            "label": "1.1 Definition, Evolution & Data Science",
            "crumb": "Unit 1.1",
            "pageLabel": "CH 01 · Unit 1.1"
          },
          {
            "id": "unit-1-2",
            "href": "02-maturity-skills-and-ab-continuum.html",
            "label": "1.2 Maturity, Skills & Type A / B",
            "crumb": "Unit 1.2",
            "pageLabel": "CH 01 · Unit 1.2"
          },
          {
            "id": "unit-1-3",
            "href": "03-stakeholders-and-organization.html",
            "label": "1.3 Stakeholders & Organization",
            "crumb": "Unit 1.3",
            "pageLabel": "CH 01 · Unit 1.3"
          },
          {
            "id": "quiz-practice",
            "href": "04-quiz-and-exercises.html",
            "label": "1.4 Quiz & Case Exercises (1–5)",
            "crumb": "Unit 1.4",
            "pageLabel": "CH 01 · Unit 1.4"
          }
        ]
      },
      {
        "id": "ch02",
        "num": 2,
        "title": "Chapter 2: The Data Engineering Lifecycle",
        "estMinutes": 45,
        "exerciseCount": 5,
        "quizCount": 8,
        "nav": [
          {
            "id": "unit-2-1",
            "href": "01-generation-and-storage.html",
            "label": "2.1 Generation & Storage",
            "crumb": "Unit 2.1",
            "pageLabel": "CH 02 · Unit 2.1"
          },
          {
            "id": "unit-2-2",
            "href": "02-ingestion-transformation-and-serving.html",
            "label": "2.2 Ingestion, Transformation & Serving",
            "crumb": "Unit 2.2",
            "pageLabel": "CH 02 · Unit 2.2"
          },
          {
            "id": "unit-2-3",
            "href": "03-undercurrents-security-and-data-management.html",
            "label": "2.3 Security & Data Management",
            "crumb": "Unit 2.3",
            "pageLabel": "CH 02 · Unit 2.3"
          },
          {
            "id": "unit-2-4",
            "href": "04-undercurrents-dataops-orchestration-architecture-swe.html",
            "label": "2.4 Orchestration, DataOps, Architecture & SWE",
            "crumb": "Unit 2.4",
            "pageLabel": "CH 02 · Unit 2.4"
          },
          {
            "id": "quiz-practice",
            "href": "05-quiz-and-exercises.html",
            "label": "2.5 Quiz & Case Exercises",
            "crumb": "Quiz & Exercises",
            "pageLabel": "CH 02 · Quiz & Exercises"
          }
        ]
      }
    ]
  }
];

  function getCourse(id) {
    return COURSES.find((c) => c.id === id) || null;
  }

  function getChapter(course, chapterId) {
    return course ? course.chapters.find((ch) => ch.id === chapterId) || null : null;
  }

  function flattenNav(chapter) {
    const out = [];
    (chapter.nav || []).forEach((entry) => {
      if (entry.group) entry.items.forEach((item) => out.push(item));
      else out.push(entry);
    });
    return out;
  }

  function getUnitIds(chapter) {
    return flattenNav(chapter).filter((item) => item.id !== "quiz-practice").map((item) => item.id);
  }

  window.LM_COURSES = { list: COURSES, getCourse, getChapter, flattenNav, getUnitIds };
})();
