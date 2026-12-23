/* Fundamentals of Data Engineering: Interactive Labs
 * Depends on: src/assets/js/labs.js
 */
(function () {
  "use strict";

  const { registerLookupLab } = window.LM.labs;

  /* FDE Lab 1A: Data Maturity & Type A / Type B Strategy Simulator */
  const FDE_MATURITY_ORGS = {
    legacy_mfg: {
      stage: "Stage 1 · Starting with Data",
      role: "Type A (Abstraction-First Generalist)",
      fact: "Company age (85 years) and revenue ($1.4B) do not create data maturity. Siloed ERP exports and ad-hoc spreadsheet KPIs place this firm squarely in Stage 1.",
      outcomes: {
        turnkey_foundation: {
          verdict: "OPTIMAL STAGE 1 STRATEGY",
          cls: "result-value is-accept",
          note: "Securing an executive sponsor, auditing source ERP tables, and deploying managed ELT + warehouse primitives delivers visible quick wins while avoiding undifferentiated heavy lifting."
        },
        premature_ml: {
          verdict: "ANTI-PATTERN · PREMATURE ML TRAP",
          cls: "result-value is-reject",
          note: "Without clean ingestion, consistent definitions, or automated pipelines, data scientists spend 80% of their week wrangling CSVs and models never reach production."
        },
        formal_dataops: {
          verdict: "PREMATURE SPECIALIZATION",
          cls: "result-value is-unknown",
          note: "Enterprise catalogs and specialized platform squads add process friction before basic data trust, sponsorship, and foundational pipelines exist."
        },
        custom_engine: {
          verdict: "ANTI-PATTERN · UNDIFFERENTIATED HEAVY LIFTING",
          cls: "result-value is-reject",
          note: "Building a custom streaming engine for daily ERP reporting burns budget and goodwill before stakeholders see a single reliable report."
        }
      }
    },
    series_b_saas: {
      stage: "Stage 2 · Scaling with Data",
      role: "Type A Core + Targeted Type B Specialists",
      fact: "A centralized warehouse already serves daily BI, but growing source volume, brittle manual DAGs, and ML feature requests indicate the transition into Stage 2.",
      outcomes: {
        turnkey_foundation: {
          verdict: "INSUFFICIENT FOR STAGE 2 SCALE",
          cls: "result-value is-unknown",
          note: "Quick-win ad-hoc scripts got the company off the ground, but unaddressed technical debt and lack of automated testing now throttle engineering throughput."
        },
        premature_ml: {
          verdict: "RISKY WITHOUT DATAOPS FOUNDATION",
          cls: "result-value is-unknown",
          note: "Jumping into production ML before stabilizing schema contracts, CI/CD, and observability turns every upstream app deploy into a silent model regression."
        },
        formal_dataops: {
          verdict: "OPTIMAL STAGE 2 STRATEGY",
          cls: "result-value is-accept",
          note: "Formalizing data practices, adopting DevOps/DataOps automation, and simplifying deployment removes the true Stage 2 bottleneck: data engineering team throughput."
        },
        custom_engine: {
          verdict: "SOCIAL-PROOF OVER-ENGINEERING",
          cls: "result-value is-reject",
          note: "Rewriting standard batch/stream pipelines from scratch mimics hyperscaler blog posts without creating customer-facing competitive advantage."
        }
      }
    },
    marketplace_leader: {
      stage: "Stage 3 · Leading with Data",
      role: "Specialized Type A + Type B (Competitive Moat)",
      fact: "Automated self-service pipelines, governed catalogs, and sub-second pricing/recommendation loops signal Stage 3 maturity.",
      outcomes: {
        turnkey_foundation: {
          verdict: "REGRESSION RISK",
          cls: "result-value is-unknown",
          note: "Basic turnkey ingestion is already table stakes here; resting on early-stage habits without governance and lineage causes silent regression back to Stage 2."
        },
        premature_ml: {
          verdict: "MISSING GOVERNANCE & MOAT FOCUS",
          cls: "result-value is-unknown",
          note: "Ad-hoc model experiments without MLOps, lineage, and automated quality controls erode trust across self-service consumers."
        },
        formal_dataops: {
          verdict: "SOLID MAINTENANCE, PARTIAL MOAT",
          cls: "result-value is-accept",
          note: "Continuous DataOps, catalog, and governance discipline prevents complacency. Pair it with selective Type B engineering only where custom systems create a true competitive edge."
        },
        custom_engine: {
          verdict: "OPTIMAL STAGE 3 MOAT (WITH GOVERNANCE)",
          cls: "result-value is-accept",
          note: "At Stage 3, building custom low-latency scoring or domain tooling pays off strictly because it powers the company's core competitive differentiation, backed by automated governance and lineage."
        }
      }
    }
  };

  registerLookupLab("fde-ch1-maturity", {
    selects: ["fde-org", "fde-move"],
    resolve([orgKey, moveKey]) {
      const org = FDE_MATURITY_ORGS[orgKey] || FDE_MATURITY_ORGS.legacy_mfg;
      const res = org.outcomes[moveKey] || org.outcomes.turnkey_foundation;
      return { stage: org.stage, role: org.role, verdict: res.verdict, cls: res.cls, note: `${org.fact} ${res.note}` };
    },
    fields: { "fde-stage": "stage", "fde-role": "role", "fde-verdict": "verdict", "fde-note": "note" },
    classes: { "fde-verdict": "cls" }
  });

  /* FDE Lab 1B: Organizational Stakeholder & Facing Direction Explorer */
  registerLookupLab("fde-ch1-stakeholders", {
    btnAttr: "fde-case",
    initial: "schema_break",
    cases: {
      schema_break: {
        dir: "Internal-Facing Pipeline Boundary",
        upstream: "Software Engineers (own checkout microservice & event payloads)",
        downstream: "Data Analysts & Data Scientists (revenue dashboards & churn features)",
        exec: "CTO / Engineering Managers (align app release lifecycle with data contracts)",
        action: "Partner with software engineers at feature inception to define explicit event schemas, volume expectations, and deprecation gates instead of patching broken downstream ETL after deploy."
      },
      tenant_widget: {
        dir: "External-Facing Application Feedback Loop",
        upstream: "Software Engineers, Data Architects & DevOps/SREs",
        downstream: "External SaaS Customers (live in-app analytics widget) & Product Manager",
        exec: "CTO (external platform architecture) & CDO (multitenant privacy/compliance)",
        action: "Enforce row-level multitenant isolation, strict per-user query resource caps, and high-concurrency serving. Never expose an unguarded internal BI warehouse directly to end-user traffic."
      },
      laptop_ds: {
        dir: "Internal-Facing ML Enablement",
        upstream: "Data Architects & Source System Owners",
        downstream: "Data Scientists & ML Engineers (currently downsampling 2% on laptops)",
        exec: "CAO / Chief Algorithms Officer (production ML ROI)",
        action: "Automate scalable collection, cleaning, and feature transformation (bottom three layers of the Hierarchy of Needs) so data scientists spend >90% of their time on modeling and experimentation."
      },
      cloud_migration: {
        dir: "Cross-Organization Platform Initiative",
        upstream: "Data Architects (cloud blueprint & governance) & DevOps/SREs",
        downstream: "All BI, Analytics & Data Product Squads",
        exec: "CIO (internal IT transformation), CDO (data assets/governance) & Project Manager",
        action: "Coordinate multi-quarter migration sprints with Project Management to filter backlog noise while translating architectural trade-offs, TCO, and timeline realities to executive sponsors."
      }
    },
    fields: {
      "fde-dir": "dir",
      "fde-upstream": "upstream",
      "fde-downstream": "downstream",
      "fde-exec": "exec",
      "fde-action": "action"
    }
  });

  /* FDE Lab 2A: Storage Temperature & Access Pattern Advisor */
  const FDE_STORAGE_WORKLOADS = {
    customer_portal: {
      temp: "Hot Data (multiple queries per second, strict SLA)",
      outcomes: {
        oltp_cache: {
          verdict: "OPTIMAL FIT",
          cls: "result-value is-accept",
          note: "Low-latency transactional storage paired with caching serves frequent user reads/writes well within interactive SLAs."
        },
        cloud_dw: {
          verdict: "CAUTION · HIGH CONCURRENCY & COST",
          cls: "result-value is-unknown",
          note: "Cloud data warehouses optimize analytical scans rather than high-concurrency row lookups; exposing one directly to live customer requests risks latency spikes and tenant isolation issues."
        },
        cold_archive: {
          verdict: "SEVERE MISMATCH · SLA FAILURE",
          cls: "result-value is-reject",
          note: "Archival storage tiers charge high retrieval fees and impose minutes-to-hours restore delays, making them unsuitable for hot user-facing workloads."
        },
        obj_random: {
          verdict: "ANTI-PATTERN · UNNATURAL ACT",
          cls: "result-value is-reject",
          note: "High-rate random access updates on object storage trigger massive rewrite overhead because object stores are designed for immutable writes and sequential reads."
        }
      }
    },
    weekly_bi: {
      temp: "Lukewarm Data (queried daily to weekly for trends)",
      outcomes: {
        oltp_cache: {
          verdict: "RISK · SOURCE CONTENTION",
          cls: "result-value is-reject",
          note: "Running heavy analytical aggregations directly on a live production OLTP database creates resource contention that slows down customer transactions."
        },
        cloud_dw: {
          verdict: "OPTIMAL FIT",
          cls: "result-value is-accept",
          note: "A cloud data warehouse or lakehouse combines enforced or flexible schemas with columnar analytical scans, balancing monthly storage cost and fast BI dashboards."
        },
        cold_archive: {
          verdict: "TOO SLOW FOR RECURRING BI",
          cls: "result-value is-reject",
          note: "Repeatedly thawing archived files for weekly dashboards erases cheap storage savings through steep retrieval charges."
        },
        obj_random: {
          verdict: "ANTI-PATTERN · UNNATURAL ACT",
          cls: "result-value is-reject",
          note: "Performing row-by-row random updates directly on raw object storage incurs severe performance overhead; use append/batch table formats or a warehouse instead."
        }
      }
    },
    compliance_audit: {
      temp: "Cold Data (seldom queried, multi-year legal retention)",
      outcomes: {
        oltp_cache: {
          verdict: "OVERPROVISIONED COST",
          cls: "result-value is-reject",
          note: "Keeping seven-year compliance logs on hot transactional SSDs wastes substantial monthly budget for data almost never read."
        },
        cloud_dw: {
          verdict: "HIGHER COST THAN NECESSARY",
          cls: "result-value is-unknown",
          note: "Active warehouse storage costs far more than archival object classes; retain active years in the warehouse and tier older partitions to cold archive."
        },
        cold_archive: {
          verdict: "OPTIMAL FIT",
          cls: "result-value is-accept",
          note: "Archival object storage classes offer ultra-low monthly storage cost plus immutability policies to prevent accidental or deliberate deletion of compliance records."
        },
        obj_random: {
          verdict: "ANTI-PATTERN · VIOLATES IMMUTABILITY",
          cls: "result-value is-reject",
          note: "Compliance archives should be immutable append-only records with governed retention/deletion policies, not random in-place mutations."
        }
      }
    }
  };

  registerLookupLab("fde-ch2-storage-tier", {
    selects: ["fde2-workload", "fde2-storage"],
    resolve([wlKey, stKey]) {
      const wl = FDE_STORAGE_WORKLOADS[wlKey] || FDE_STORAGE_WORKLOADS.customer_portal;
      const res = wl.outcomes[stKey] || wl.outcomes.oltp_cache;
      return { temp: wl.temp, verdict: res.verdict, cls: res.cls, note: res.note };
    },
    fields: { "fde2-temp": "temp", "fde2-verdict": "verdict", "fde2-note": "note" },
    classes: { "fde2-verdict": "cls" }
  });

  /* FDE Lab 2B: Lifecycle Incident & Undercurrent Triage Simulator */
  registerLookupLab("fde-ch2-undercurrent-triage", {
    btnAttr: "fde2-inc",
    initial: "stale_report",
    cases: {
      stale_report: {
        stage: "Ingestion & Transformation -> Serving (BI)",
        undercurrent: "DataOps (Observability & Monitoring + Incident Response)",
        root: "Silent pipeline failure went undetected for two weeks because there were no automated freshness alerts, statistical process controls (SPC), or Data Observability Driven Development (DODD) checks.",
        fix: "Instrument pipeline observability and monitoring first (freshness SLAs, row-count bounds, alerting) so data engineers detect and resolve failures proactively before business stakeholders spot stale reports."
      },
      cron_overlap: {
        stage: "Ingestion -> Transformation",
        undercurrent: "Orchestration & DataOps (Automation)",
        root: "Time-only cron schedules have zero awareness of upstream job completion. When an upstream extract ran long, the downstream transform fired on incomplete data.",
        fix: "Migrate time-based cron scripts to a DAG-based orchestrator (such as Airflow, Prefect, or Dagster) that triggers downstream tasks strictly on upstream dependency completion, backed by CI/CD DAG validation."
      },
      superuser_leak: {
        stage: "Cross-Lifecycle (Storage & Serving)",
        undercurrent: "Security (Principle of Least Privilege)",
        root: "Granting blanket admin/superuser access to all analysts and engineers violates least privilege, turning a routine mistake or phished credential into a broad breach.",
        fix: "Enforce role-based least privilege (only the minimum access needed for the required duration), encrypt sensitive fields at rest and in transit, mask PII, and cultivate security awareness across the team."
      },
      gdpr_delete: {
        stage: "Storage & Transformation",
        undercurrent: "Data Management (Data Lineage, Lifecycle Management & Privacy)",
        root: "Write-once raw files in a data lake lacked lineage tracking and ACID deletion capability, making it impossible to locate and erase one customer's records cleanly under GDPR/CCPA.",
        fix: "Track end-to-end data lineage to map every downstream copy of PII, and adopt transactional lake formats (such as Delta Lake or Iceberg) plus automated retention/deletion workflows."
      },
      metric_drift: {
        stage: "Transformation -> Serving (BI & Self-Service)",
        undercurrent: "Data Management (Business Metadata, Governance & Accountability)",
        root: "Two departments defined 'active customer' differently (30-day vs. 90-day purchase window) because no business metadata catalog or accountable domain owner existed.",
        fix: "Publish shared business metadata definitions in a data catalog, assign explicit data accountability for core entities (MDM golden records), and standardize shared business logic."
      }
    },
    fields: {
      "inc-stage": "stage",
      "inc-undercurrent": "undercurrent",
      "inc-root": "root",
      "inc-fix": "fix"
    }
  });
})();
