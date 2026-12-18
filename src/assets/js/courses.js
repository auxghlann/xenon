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
    "totalChapters": 12,
    "chapters": [
      {
        "id": "ch01",
        "num": 1,
        "title": "Chapter 1: Background to T-SQL",
        "exerciseCount": 3,
        "quizCount": 8,
        "nav": [
          {
            "id": "unit-1-1",
            "href": "01-sql-set-theory-logic.html",
            "label": "1.1 SQL, Set Theory & Predicate Logic",
            "crumb": "Unit 1.1",
            "pageLabel": "CH 01 · Unit 1.1"
          },
          {
            "id": "unit-1-2",
            "href": "02-relational-model-3vl-normalization.html",
            "label": "1.2 Relational Model, 3VL & Normalization",
            "crumb": "Unit 1.2",
            "pageLabel": "CH 01 · Unit 1.2"
          },
          {
            "id": "unit-1-3",
            "href": "03-sql-server-architecture.html",
            "label": "1.3 SQL Server & Azure SQL Architecture",
            "crumb": "Unit 1.3",
            "pageLabel": "CH 01 · Unit 1.3"
          },
          {
            "id": "unit-1-4",
            "href": "04-tables-and-data-integrity.html",
            "label": "1.4 Creating Tables & Data Integrity",
            "crumb": "Unit 1.4",
            "pageLabel": "CH 01 · Unit 1.4"
          },
          {
            "id": "quiz-practice",
            "href": "05-quiz-and-practice.html",
            "label": "1.5 Knowledge Check & Practice",
            "crumb": "Quiz & Practice",
            "pageLabel": "CH 01 · Quiz & Practice"
          }
        ]
      },
      {
        "id": "ch02",
        "num": 2,
        "title": "Chapter 2: Single-Table Queries",
        "exerciseCount": 10,
        "quizCount": 8,
        "nav": [
          {
            "group": "2.1 Logical Query Processing",
            "items": [
              {
                "id": "unit-2-1a",
                "href": "01a-from-where-group-having.html",
                "label": "2.1a FROM, WHERE, GROUP BY & HAVING",
                "crumb": "2.1a FROM–HAVING",
                "pageLabel": "CH 02 · 2.1a"
              },
              {
                "id": "unit-2-1b",
                "href": "01b-select-distinct-order-by.html",
                "label": "2.1b SELECT, DISTINCT & ORDER BY",
                "crumb": "2.1b SELECT–ORDER BY",
                "pageLabel": "CH 02 · 2.1b"
              }
            ]
          },
          {
            "id": "unit-2-2",
            "href": "02-top-offset-fetch-windows.html",
            "label": "2.2 TOP, OFFSET-FETCH & Windows",
            "crumb": "Unit 2.2",
            "pageLabel": "CH 02 · Unit 2.2"
          },
          {
            "group": "2.3 Expressions, CASE & NULLs",
            "items": [
              {
                "id": "unit-2-3a",
                "href": "03a-predicates-and-operators.html",
                "label": "2.3a Predicates & Operators",
                "crumb": "2.3a Predicates & Operators",
                "pageLabel": "CH 02 · 2.3a"
              },
              {
                "id": "unit-2-3b",
                "href": "03b-case-expressions.html",
                "label": "2.3b CASE Expressions & Abbreviations",
                "crumb": "2.3b CASE Expressions",
                "pageLabel": "CH 02 · 2.3b"
              },
              {
                "id": "unit-2-3c",
                "href": "03c-nulls-and-distinct-predicate.html",
                "label": "2.3c NULLs & Distinct Predicate",
                "crumb": "2.3c NULLs & Distinct",
                "pageLabel": "CH 02 · 2.3c"
              },
              {
                "id": "unit-2-3d",
                "href": "03d-greatest-least-all-at-once.html",
                "label": "2.3d GREATEST, LEAST & All-at-Once",
                "crumb": "2.3d GREATEST & All-at-Once",
                "pageLabel": "CH 02 · 2.3d"
              }
            ]
          },
          {
            "group": "2.4 Working with Character Data",
            "items": [
              {
                "id": "unit-2-4a",
                "href": "04a-character-types-and-collation.html",
                "label": "2.4a Character Types & Collation",
                "crumb": "2.4a Types & Collation",
                "pageLabel": "CH 02 · 2.4a"
              },
              {
                "id": "unit-2-4b",
                "href": "04b-string-operators-and-functions.html",
                "label": "2.4b String Operators & Functions",
                "crumb": "2.4b String Functions",
                "pageLabel": "CH 02 · 2.4b"
              },
              {
                "id": "unit-2-4c",
                "href": "04c-pattern-matching-like.html",
                "label": "2.4c Pattern Matching with LIKE",
                "crumb": "2.4c Pattern Matching",
                "pageLabel": "CH 02 · 2.4c"
              }
            ]
          },
          {
            "group": "2.5 Working with Date & Time Data",
            "items": [
              {
                "id": "unit-2-5a",
                "href": "05a-date-time-types-literals-ranges.html",
                "label": "2.5a Types, Literals & Date Ranges",
                "crumb": "2.5a Types & Literals",
                "pageLabel": "CH 02 · 2.5a"
              },
              {
                "id": "unit-2-5b",
                "href": "05b-date-time-functions-and-zones.html",
                "label": "2.5b Date/Time Functions & Time Zones",
                "crumb": "2.5b Functions & Zones",
                "pageLabel": "CH 02 · 2.5b"
              }
            ]
          },
          {
            "id": "unit-2-6",
            "href": "06-metadata-queries.html",
            "label": "2.6 Querying Metadata",
            "crumb": "Unit 2.6",
            "pageLabel": "CH 02 · Unit 2.6"
          },
          {
            "id": "quiz-practice",
            "href": "07-quiz-and-exercises.html",
            "label": "2.7 Quiz & Practice Exercises (1–10)",
            "crumb": "Quiz & Exercises",
            "pageLabel": "CH 02 · Quiz & Exercises"
          }
        ]
      },
      {
        "id": "ch03",
        "num": 3,
        "title": "Chapter 3: Joins",
        "exerciseCount": 10,
        "quizCount": 8,
        "nav": [
          {
            "id": "unit-3-1",
            "href": "01-cross-and-inner-joins.html",
            "label": "3.1 Cross Joins & Inner Joins",
            "crumb": "Unit 3.1",
            "pageLabel": "CH 03 · Unit 3.1"
          },
          {
            "id": "unit-3-2",
            "href": "02-composite-non-equi-multi-joins.html",
            "label": "3.2 Composite, Non-Equi & Multi-Joins",
            "crumb": "Unit 3.2",
            "pageLabel": "CH 03 · Unit 3.2"
          },
          {
            "id": "unit-3-3",
            "href": "03-outer-joins.html",
            "label": "3.3 Outer Joins & Subtle Traps",
            "crumb": "Unit 3.3",
            "pageLabel": "CH 03 · Unit 3.3"
          },
          {
            "id": "quiz-practice",
            "href": "04-quiz-and-exercises.html",
            "label": "3.4 Quiz & Practice Exercises (1–9)",
            "crumb": "Unit 3.4",
            "pageLabel": "CH 03 · Quiz & Exercises"
          }
        ]
      },
      {
        "id": "ch04",
        "num": 4,
        "title": "Chapter 4: Subqueries",
        "exerciseCount": 10,
        "quizCount": 8,
        "nav": [
          {
            "id": "unit-4-1",
            "href": "01-self-contained-subqueries.html",
            "label": "4.1 Self-Contained Subqueries",
            "crumb": "Unit 4.1",
            "pageLabel": "CH 04 · Unit 4.1"
          },
          {
            "id": "unit-4-2",
            "href": "02-correlated-subqueries-and-exists.html",
            "label": "4.2 Correlated Subqueries & EXISTS",
            "crumb": "Unit 4.2",
            "pageLabel": "CH 04 · Unit 4.2"
          },
          {
            "id": "unit-4-3",
            "href": "03-previous-next-and-running-aggregates.html",
            "label": "4.3 Previous, Next & Running Totals",
            "crumb": "Unit 4.3",
            "pageLabel": "CH 04 · Unit 4.3"
          },
          {
            "id": "unit-4-4",
            "href": "04-misbehaving-subqueries.html",
            "label": "4.4 Misbehaving Subqueries",
            "crumb": "Unit 4.4",
            "pageLabel": "CH 04 · Unit 4.4"
          },
          {
            "id": "quiz-practice",
            "href": "05-quiz-and-exercises.html",
            "label": "4.5 Quiz & Practice Exercises (1–10)",
            "crumb": "Unit 4.5",
            "pageLabel": "CH 04 · Quiz & Exercises"
          }
        ]
      },
      {
        "id": "ch05",
        "num": 5,
        "title": "Chapter 5: Table Expressions",
        "exerciseCount": 10,
        "quizCount": 8,
        "nav": [
          {
            "id": "unit-5-1",
            "href": "01-derived-tables.html",
            "label": "5.1 Derived Tables",
            "crumb": "5.1 Derived Tables",
            "pageLabel": "Unit 5.1"
          },
          {
            "id": "unit-5-2",
            "href": "02-common-table-expressions.html",
            "label": "5.2 Common Table Expressions",
            "crumb": "5.2 Common Table Expressions",
            "pageLabel": "Unit 5.2"
          },
          {
            "id": "unit-5-3",
            "href": "03-views.html",
            "label": "5.3 Views & View Options",
            "crumb": "5.3 Views & View Options",
            "pageLabel": "Unit 5.3"
          },
          {
            "id": "unit-5-4",
            "href": "04-inline-tvfs.html",
            "label": "5.4 Inline Table-Valued Functions",
            "crumb": "5.4 Inline TVFs",
            "pageLabel": "Unit 5.4"
          },
          {
            "id": "unit-5-5",
            "href": "05-apply-operator.html",
            "label": "5.5 The APPLY Operator",
            "crumb": "5.5 The APPLY Operator",
            "pageLabel": "Unit 5.5"
          },
          {
            "id": "quiz-practice",
            "href": "06-quiz-and-exercises.html",
            "label": "5.6 Quiz & Practice Exercises (1–6)",
            "crumb": "5.6 Quiz & Practice",
            "pageLabel": "Unit 5.6 Quiz & Practice"
          }
        ]
      },
      {
        "id": "ch06",
        "num": 6,
        "title": "Chapter 6: Set Operators",
        "exerciseCount": 6,
        "quizCount": 8,
        "nav": [
          {
            "id": "unit-6-1",
            "href": "01-set-operator-rules-and-union.html",
            "label": "6.1 Rules & UNION / UNION ALL",
            "crumb": "6.1 Rules & UNION",
            "pageLabel": "Unit 6.1"
          },
          {
            "id": "unit-6-2",
            "href": "02-intersect-and-intersect-all.html",
            "label": "6.2 INTERSECT & INTERSECT ALL",
            "crumb": "6.2 INTERSECT",
            "pageLabel": "Unit 6.2"
          },
          {
            "id": "unit-6-3",
            "href": "03-except-and-except-all.html",
            "label": "6.3 EXCEPT & EXCEPT ALL",
            "crumb": "6.3 EXCEPT",
            "pageLabel": "Unit 6.3"
          },
          {
            "id": "unit-6-4",
            "href": "04-precedence-and-logical-phases.html",
            "label": "6.4 Precedence & Logical Phases",
            "crumb": "6.4 Precedence & Phases",
            "pageLabel": "Unit 6.4"
          },
          {
            "id": "quiz-practice",
            "href": "05-quiz-and-exercises.html",
            "label": "6.5 Quiz & Practice Exercises (1–6)",
            "crumb": "6.5 Quiz & Practice",
            "pageLabel": "Unit 6.5 Quiz & Practice"
          }
        ]
      },
      {
        "id": "ch07",
        "num": 7,
        "title": "Chapter 7: T-SQL for Data Analysis",
        "exerciseCount": 8,
        "quizCount": 8,
        "nav": [
          {
            "id": "unit-7-1",
            "href": "01-window-functions.html",
            "label": "7.1 Window Functions",
            "crumb": "Unit 7.1",
            "pageLabel": "CH 07 · Unit 7.1"
          },
          {
            "id": "unit-7-2",
            "href": "02-pivoting-data.html",
            "label": "7.2 Pivoting Data",
            "crumb": "Unit 7.2",
            "pageLabel": "CH 07 · Unit 7.2"
          },
          {
            "id": "unit-7-3",
            "href": "03-unpivoting-data.html",
            "label": "7.3 Unpivoting Data",
            "crumb": "Unit 7.3",
            "pageLabel": "CH 07 · Unit 7.3"
          },
          {
            "id": "unit-7-4",
            "href": "04-grouping-sets.html",
            "label": "7.4 Grouping Sets",
            "crumb": "Unit 7.4",
            "pageLabel": "CH 07 · Unit 7.4"
          },
          {
            "id": "unit-7-5",
            "href": "05-time-series.html",
            "label": "7.5 Time Series",
            "crumb": "Unit 7.5",
            "pageLabel": "CH 07 · Unit 7.5"
          },
          {
            "id": "quiz-practice",
            "href": "06-quiz-and-exercises.html",
            "label": "7.6 Quiz & Practice Exercises (1–8)",
            "crumb": "Quiz & Exercises",
            "pageLabel": "CH 07 · Quiz & Exercises"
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
