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
        "estMinutes": 60,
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
      },
      {
        "id": "ch04",
        "num": 4,
        "title": "Module 4: Aggregating, Grouping, and Logical Query Processing",
        "estMinutes": 65,
        "exerciseCount": 0,
        "quizCount": 6,
        "nav": [
          {
            "id": "unit-4-1",
            "href": "01-aggregate-functions.html",
            "label": "4.1 Aggregate Functions",
            "crumb": "4.1 Aggregates",
            "pageLabel": "M04 · 4.1"
          },
          {
            "id": "unit-4-2",
            "href": "02-grouping-with-group-by.html",
            "label": "4.2 Grouping Rows with GROUP BY",
            "crumb": "4.2 GROUP BY",
            "pageLabel": "M04 · 4.2"
          },
          {
            "id": "unit-4-3",
            "href": "03-having-and-conditional-aggregation.html",
            "label": "4.3 Filtering Groups with HAVING and Conditional Aggregation",
            "crumb": "4.3 HAVING & CASE",
            "pageLabel": "M04 · 4.3"
          },
          {
            "id": "unit-4-4",
            "href": "04-grouping-sets-rollup-cube.html",
            "label": "4.4 Subtotals with GROUPING SETS, ROLLUP, and CUBE",
            "crumb": "4.4 Subtotals",
            "pageLabel": "M04 · 4.4"
          },
          {
            "id": "unit-4-5",
            "href": "05-logical-query-processing.html",
            "label": "4.5 Logical Query Processing Order",
            "crumb": "4.5 Query Order",
            "pageLabel": "M04 · 4.5"
          },
          {
            "id": "quiz-practice",
            "href": "06-quiz-and-practice.html",
            "label": "4.6 Knowledge Check",
            "crumb": "Knowledge Check",
            "pageLabel": "M04 · 4.6"
          }
        ]
      },
      {
        "id": "ch05",
        "num": 5,
        "title": "Module 5: Working with Text and Dates",
        "estMinutes": 68,
        "exerciseCount": 0,
        "quizCount": 6,
        "nav": [
          {
            "id": "unit-5-1",
            "href": "01-character-types-and-collation.html",
            "label": "5.1 Character Data Types and Collation",
            "crumb": "5.1 Character Types",
            "pageLabel": "M05 · 5.1"
          },
          {
            "id": "unit-5-2",
            "href": "02-core-string-functions.html",
            "label": "5.2 Core String Functions",
            "crumb": "5.2 Core Strings",
            "pageLabel": "M05 · 5.2"
          },
          {
            "id": "unit-5-3",
            "href": "03-aggregating-splitting-and-like.html",
            "label": "5.3 Aggregating, Splitting, and Pattern Matching",
            "crumb": "5.3 Aggregates & LIKE",
            "pageLabel": "M05 · 5.3"
          },
          {
            "id": "unit-5-4",
            "href": "04-date-types-and-safe-literals.html",
            "label": "5.4 Date and Time Types and Safe Literals",
            "crumb": "5.4 Date Types",
            "pageLabel": "M05 · 5.4"
          },
          {
            "id": "unit-5-5",
            "href": "05-date-math-and-half-open-ranges.html",
            "label": "5.5 Date Math and Half-Open Ranges",
            "crumb": "5.5 Date Math & Ranges",
            "pageLabel": "M05 · 5.5"
          },
          {
            "id": "unit-5-6",
            "href": "06-timezones-and-date-spines.html",
            "label": "5.6 Time Zones and Generating Date Spines",
            "crumb": "5.6 Time Zones & Spines",
            "pageLabel": "M05 · 5.6"
          },
          {
            "id": "quiz-practice",
            "href": "07-quiz-and-practice.html",
            "label": "5.7 Knowledge Check",
            "crumb": "Knowledge Check",
            "pageLabel": "M05 · 5.7"
          }
        ]
      },
      {
        "id": "ch06",
        "num": 6,
        "title": "Module 6: Joining Tables and Cardinality",
        "estMinutes": 66,
        "exerciseCount": 0,
        "quizCount": 6,
        "nav": [
          {
            "id": "unit-6-1",
            "href": "01-keys-and-inner-join.html",
            "label": "6.1 Keys, Relationships, and INNER JOIN",
            "crumb": "6.1 Keys & INNER JOIN",
            "pageLabel": "M06 · 6.1"
          },
          {
            "id": "unit-6-2",
            "href": "02-outer-and-cross-joins.html",
            "label": "6.2 Outer Joins and CROSS JOIN",
            "crumb": "6.2 Outer & CROSS JOIN",
            "pageLabel": "M06 · 6.2"
          },
          {
            "id": "unit-6-3",
            "href": "03-cardinality-and-fanout.html",
            "label": "6.3 Cardinality and Preventing Fan-Out",
            "crumb": "6.3 Cardinality & Fan-Out",
            "pageLabel": "M06 · 6.3"
          },
          {
            "id": "unit-6-4",
            "href": "04-self-composite-and-range-joins.html",
            "label": "6.4 Self, Composite, and Range Joins",
            "crumb": "6.4 Self, Composite & Range",
            "pageLabel": "M06 · 6.4"
          },
          {
            "id": "unit-6-5",
            "href": "05-physical-join-algorithms.html",
            "label": "6.5 How SQL Executes Joins Physically",
            "crumb": "6.5 Physical Join Algorithms",
            "pageLabel": "M06 · 6.5"
          },
          {
            "id": "quiz-practice",
            "href": "06-quiz-and-practice.html",
            "label": "6.6 Knowledge Check",
            "crumb": "Knowledge Check",
            "pageLabel": "M06 · 6.6"
          }
        ]
      },
      {
        "id": "ch07",
        "num": 7,
        "title": "Module 7: Subqueries, CTEs, and Reusable Logic",
        "estMinutes": 76,
        "exerciseCount": 0,
        "quizCount": 6,
        "nav": [
          {
            "id": "unit-7-1",
            "href": "01-self-contained-subqueries.html",
            "label": "7.1 Self-Contained Subqueries",
            "crumb": "7.1 Subqueries",
            "pageLabel": "M07 · 7.1"
          },
          {
            "id": "unit-7-2",
            "href": "02-correlated-subqueries-and-exists.html",
            "label": "7.2 Correlated Subqueries and EXISTS",
            "crumb": "7.2 Correlated & EXISTS",
            "pageLabel": "M07 · 7.2"
          },
          {
            "id": "unit-7-3",
            "href": "03-derived-tables-and-ctes.html",
            "label": "7.3 Derived Tables and CTEs",
            "crumb": "7.3 Derived Tables & CTEs",
            "pageLabel": "M07 · 7.3"
          },
          {
            "id": "unit-7-4",
            "href": "04-apply-operator.html",
            "label": "7.4 Correlated Table Expressions with APPLY",
            "crumb": "7.4 APPLY Operator",
            "pageLabel": "M07 · 7.4"
          },
          {
            "id": "unit-7-5",
            "href": "05-views-and-inline-tvfs.html",
            "label": "7.5 Views and Inline Table-Valued Functions",
            "crumb": "7.5 Views & Inline TVFs",
            "pageLabel": "M07 · 7.5"
          },
          {
            "id": "unit-7-6",
            "href": "06-set-operators.html",
            "label": "7.6 Set Operators",
            "crumb": "7.6 Set Operators",
            "pageLabel": "M07 · 7.6"
          },
          {
            "id": "quiz-practice",
            "href": "07-quiz-and-practice.html",
            "label": "7.7 Knowledge Check",
            "crumb": "Knowledge Check",
            "pageLabel": "M07 · 7.7"
          }
        ]
      },
      {
        "id": "ch08",
        "num": 8,
        "title": "Module 8: Window Functions and Analytics",
        "estMinutes": 77,
        "exerciseCount": 0,
        "quizCount": 6,
        "nav": [
          {
            "id": "unit-8-1",
            "href": "01-over-partition-and-order.html",
            "label": "8.1 Understanding OVER, PARTITION BY, and ORDER BY",
            "crumb": "8.1 OVER & PARTITION",
            "pageLabel": "M08 · 8.1"
          },
          {
            "id": "unit-8-2",
            "href": "02-window-frames-rows-vs-range.html",
            "label": "8.2 Window Frames: ROWS vs. RANGE",
            "crumb": "8.2 ROWS vs. RANGE",
            "pageLabel": "M08 · 8.2"
          },
          {
            "id": "unit-8-3",
            "href": "03-ranking-functions.html",
            "label": "8.3 Ranking Functions",
            "crumb": "8.3 Ranking Functions",
            "pageLabel": "M08 · 8.3"
          },
          {
            "id": "unit-8-4",
            "href": "04-offset-functions.html",
            "label": "8.4 Offset and Value Functions",
            "crumb": "8.4 Offset & Value Functions",
            "pageLabel": "M08 · 8.4"
          },
          {
            "id": "unit-8-5",
            "href": "05-topn-dedup-and-percent-of-total.html",
            "label": "8.5 Top-N, Deduplication, and Percent-of-Total",
            "crumb": "8.5 Top-N, Dedup & %",
            "pageLabel": "M08 · 8.5"
          },
          {
            "id": "unit-8-6",
            "href": "06-keyset-pagination-and-pivoting.html",
            "label": "8.6 Keyset Pagination and Pivoting",
            "crumb": "8.6 Keyset & Pivoting",
            "pageLabel": "M08 · 8.6"
          },
          {
            "id": "quiz-practice",
            "href": "07-quiz-and-practice.html",
            "label": "8.7 Knowledge Check",
            "crumb": "Knowledge Check",
            "pageLabel": "M08 · 8.7"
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
    "totalChapters": 10,
    "chapters": [
      {
        "id": "ch01",
        "num": 1,
        "title": "Module 1: What Data Engineering Actually Is",
        "estMinutes": 52,
        "exerciseCount": 0,
        "quizCount": 6,
        "nav": [
          {
            "id": "unit-1-1",
            "href": "01-lifecycle-and-workload-divide.html",
            "label": "1.1 What Data Engineering Covers and OLTP vs. OLAP",
            "crumb": "1.1",
            "pageLabel": "M01 · 1.1"
          },
          {
            "id": "unit-1-2",
            "href": "02-maturity-and-roles.html",
            "label": "1.2 Data Maturity and Role Archetypes",
            "crumb": "1.2",
            "pageLabel": "M01 · 1.2"
          },
          {
            "id": "unit-1-3",
            "href": "03-stakeholders-and-contracts.html",
            "label": "1.3 Stakeholders and Ownership Boundaries",
            "crumb": "1.3",
            "pageLabel": "M01 · 1.3"
          },
          {
            "id": "unit-1-4",
            "href": "04-lifecycle-end-to-end-map.html",
            "label": "1.4 Tracing One Record Across the Lifecycle",
            "crumb": "1.4",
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
        "title": "Module 2: Data Systems Architecture and Tradeoffs",
        "estMinutes": 62,
        "exerciseCount": 0,
        "quizCount": 6,
        "nav": [
          {
            "id": "unit-2-1",
            "href": "01-architecture-principles.html",
            "label": "2.1 Core Principles of Good Data Architecture",
            "crumb": "2.1 Architecture Principles",
            "pageLabel": "M02 · 2.1"
          },
          {
            "id": "unit-2-2",
            "href": "02-layering-and-medallion-patterns.html",
            "label": "2.2 Multi-Tier and Medallion Patterns",
            "crumb": "2.2 Medallion Patterns",
            "pageLabel": "M02 · 2.2"
          },
          {
            "id": "unit-2-3",
            "href": "03-comparing-architecture-patterns.html",
            "label": "2.3 Lambda, Kappa, Lakehouse, and Data Mesh",
            "crumb": "2.3 Architecture Patterns",
            "pageLabel": "M02 · 2.3"
          },
          {
            "id": "unit-2-4",
            "href": "04-evaluating-tools-and-tco.html",
            "label": "2.4 Evaluating Technologies and Total Cost of Ownership",
            "crumb": "2.4 Tool Evaluation & TCO",
            "pageLabel": "M02 · 2.4"
          },
          {
            "id": "unit-2-5",
            "href": "05-finops-and-cost-modeling.html",
            "label": "2.5 FinOps and Back-of-the-Envelope Cost Math",
            "crumb": "2.5 FinOps & Cost Math",
            "pageLabel": "M02 · 2.5"
          },
          {
            "id": "quiz-practice",
            "href": "06-quiz-and-practice.html",
            "label": "2.6 Knowledge Check",
            "crumb": "Knowledge Check",
            "pageLabel": "M02 · 2.6"
          }
        ]
      }
    ]
  },
  {
    "id": "dimensional-modeling",
    "title": "Dimensional Modeling",
    "icon": "workflow",
    "storageKey": "dwt3e_progress_v1",
    "totalChapters": 16,
    "chapters": [
      {
        "id": "ch01",
        "num": 1,
        "title": "Module 1: Dimensional Modeling Foundations",
        "estMinutes": 50,
        "exerciseCount": 0,
        "quizCount": 6,
        "nav": [
          {
            "id": "unit-1-1",
            "href": "01-oltp-vs-analytical-models.html",
            "label": "1.1 Why Transactional Schemas Hurt Analytics",
            "crumb": "1.1 OLTP vs. Analytics",
            "pageLabel": "M01 · 1.1"
          },
          {
            "id": "unit-1-2",
            "href": "02-facts-and-dimensions.html",
            "label": "1.2 Facts vs. Dimensions",
            "crumb": "1.2 Facts & Dimensions",
            "pageLabel": "M01 · 1.2"
          },
          {
            "id": "unit-1-3",
            "href": "03-star-vs-snowflake-schemas.html",
            "label": "1.3 Star Schema vs. Snowflake Schema",
            "crumb": "1.3 Star vs. Snowflake",
            "pageLabel": "M01 · 1.3"
          },
          {
            "id": "unit-1-4",
            "href": "04-four-step-design-process.html",
            "label": "1.4 The Four-Step Design Contract",
            "crumb": "1.4 Four-Step Contract",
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
        "title": "Module 2: Grain, Transaction Facts, and Additivity",
        "estMinutes": 60,
        "exerciseCount": 0,
        "quizCount": 6,
        "nav": [
          {
            "id": "unit-2-1",
            "href": "01-declaring-the-grain.html",
            "label": "2.1 Declaring Exact Grain (Atomic vs. Summary)",
            "crumb": "2.1 Declaring the Grain",
            "pageLabel": "M02 · 2.1"
          },
          {
            "id": "unit-2-2",
            "href": "02-transaction-fact-tables.html",
            "label": "2.2 Transaction Fact Tables",
            "crumb": "2.2 Transaction Facts",
            "pageLabel": "M02 · 2.2"
          },
          {
            "id": "unit-2-3",
            "href": "03-additivity-rules.html",
            "label": "2.3 Additive, Semi-Additive, and Non-Additive Facts",
            "crumb": "2.3 Additivity Rules",
            "pageLabel": "M02 · 2.3"
          },
          {
            "id": "unit-2-4",
            "href": "04-degenerate-and-factless-facts.html",
            "label": "2.4 Degenerate Dimensions and Factless Fact Tables",
            "crumb": "2.4 Degenerate & Factless",
            "pageLabel": "M02 · 2.4"
          },
          {
            "id": "unit-2-5",
            "href": "05-nulls-and-fact-table-hygiene.html",
            "label": "2.5 Handling NULLs and Fact Table Hygiene",
            "crumb": "2.5 NULLs & Hygiene",
            "pageLabel": "M02 · 2.5"
          },
          {
            "id": "quiz-practice",
            "href": "06-quiz-and-practice.html",
            "label": "2.6 Knowledge Check",
            "crumb": "Knowledge Check",
            "pageLabel": "M02 · 2.6"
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
