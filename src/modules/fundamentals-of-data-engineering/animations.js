/* Fundamentals of Data Engineering — Animated Walkthroughs
 * Depends on: src/assets/js/animations.js
 */
(function () {
  "use strict";

  const { register } = window.LM.anims;

  /* 1. FDE Ch 1.1 — Data Science Hierarchy of Needs Bottom-Up Build */
  register("anim-fde-hierarchy", {
    title: "Data Science Hierarchy of Needs: Bottom-Up Build vs. Collapse",
    viewBox: "0 0 760 256",
    svgBody: `
      <g class="anim-node" data-el="hy-t5"><rect x="134" y="18" width="212" height="36" rx="6" class="svg-seq-5"/><text x="240" y="40" text-anchor="middle" class="svg-label svg-text-seq-5">5. AI, Deep Learning &amp; ML</text></g>
      <g class="anim-node" data-el="hy-t4"><rect x="104" y="62" width="272" height="36" rx="6" class="svg-seq-4"/><text x="240" y="84" text-anchor="middle" class="svg-label svg-text-seq-4">4. Aggregate, Label &amp; Metrics</text></g>
      <g class="anim-node" data-el="hy-t3"><rect x="74" y="106" width="332" height="36" rx="6" class="svg-seq-3"/><text x="240" y="128" text-anchor="middle" class="svg-label svg-text-seq-3">3. Explore, Clean &amp; Transform</text></g>
      <g class="anim-node" data-el="hy-t2"><rect x="44" y="150" width="392" height="36" rx="6" class="svg-seq-2"/><text x="240" y="172" text-anchor="middle" class="svg-label svg-text-seq-2">2. Move &amp; Store (Reliable Pipelines)</text></g>
      <g class="anim-node" data-el="hy-t1"><rect x="16" y="194" width="448" height="38" rx="6" class="svg-seq-1"/><text x="240" y="217" text-anchor="middle" class="svg-label svg-text-seq-1">1. Collect (Instrumentation, App DBs, Logs)</text></g>

      <g class="anim-node" data-el="hy-card">
        <rect x="486" y="26" width="256" height="202" rx="8" class="svg-box"/>
        <text x="614" y="56" text-anchor="middle" class="svg-title" data-dyn>Tier 1: Collection</text>
        <line x1="504" y1="68" x2="724" y2="68" class="svg-line-subtle"/>
        <g class="anim-node" data-el="hy-owner"><text x="614" y="96" text-anchor="middle" class="svg-mono-sm" data-dyn>Owner: Software + Data Eng</text></g>
        <g class="anim-node" data-el="hy-l1"><text x="614" y="132" text-anchor="middle" class="svg-sub" data-dyn>Clean event schemas &amp; logging</text></g>
        <g class="anim-node" data-el="hy-l2"><text x="614" y="156" text-anchor="middle" class="svg-sub" data-dyn>provide trustworthy raw signals.</text></g>
        <g class="anim-node" data-el="hy-badge"><rect x="524" y="178" width="180" height="30" rx="5" class="svg-box-ok"/><text x="614" y="197" text-anchor="middle" class="svg-label svg-text-ok" data-dyn>Foundation Ready</text></g>
      </g>
    `,
    steps: [
      {
        label: "Tier 1 — Collect",
        text: "Every downstream chart or model begins with reliable source instrumentation—application databases, APIs, and event logs.",
        els: {
          "hy-t1": { highlight: true }, "hy-t2": { dim: true }, "hy-t3": { dim: true }, "hy-t4": { dim: true }, "hy-t5": { dim: true },
          "hy-card": { text: "Tier 1: Collect" }, "hy-owner": { text: "Owner: Software + Data Eng" },
          "hy-l1": { text: "Reliable events, DBs & logs" }, "hy-l2": { text: "supply accurate raw data." },
          "hy-badge": { boxClass: "svg-box-ok", text: "Step 1 Active" }
        }
      },
      {
        label: "Tier 2 — Move & Store",
        text: "Data engineers automate ingestion into durable, governed storage so teams stop relying on manual CSV exports.",
        els: {
          "hy-t2": { highlight: true }, "hy-t3": { dim: true }, "hy-t4": { dim: true }, "hy-t5": { dim: true },
          "hy-card": { text: "Tier 2: Move & Store" }, "hy-owner": { text: "Owner: Data Engineering" },
          "hy-l1": { text: "Automated ingestion & tiered" }, "hy-l2": { text: "storage replace manual CSVs." },
          "hy-badge": { boxClass: "svg-box-ok", text: "Step 2 Active" }
        }
      },
      {
        label: "Tier 3 — Explore & Transform",
        text: "Cleaning, deduplicating, and modeling raw tables eliminates the 80% manual prep bottleneck for analysts and data scientists.",
        els: {
          "hy-t3": { highlight: true }, "hy-t4": { dim: true }, "hy-t5": { dim: true },
          "hy-card": { text: "Tier 3: Transform" }, "hy-owner": { text: "Owner: Data Engineering" },
          "hy-l1": { text: "Clean, modeled tables free" }, "hy-l2": { text: "scientists from 80% prep work." },
          "hy-badge": { boxClass: "svg-box-ok", text: "DE Core Complete" }
        }
      },
      {
        label: "Tiers 4 & 5 — Analytics & ML",
        text: "With Tiers 1–3 automated and trustworthy, BI metrics, A/B experiments, and production ML models ship sustainably.",
        els: {
          "hy-t4": { highlight: true }, "hy-t5": { highlight: true },
          "hy-card": { text: "Tiers 4-5: BI & ML" }, "hy-owner": { text: "Owner: Analytics + Data Sci" },
          "hy-l1": { text: "Trusted features & metrics" }, "hy-l2": { text: "power production AI & BI." },
          "hy-badge": { boxClass: "svg-box-ok", text: "Full Stack Ready" }
        }
      },
      {
        label: "Anti-Pattern — Skipping the Base",
        text: "When organizations hire ML teams without Tiers 1–3, unreliable inputs collapse top-tier AI initiatives into stalled prototypes.",
        els: {
          "hy-t1": { boxClass: "svg-box-err" }, "hy-t2": { boxClass: "svg-box-err" },
          "hy-t3": { dim: true, boxClass: "svg-box-err" }, "hy-t4": { dim: true, dropped: true, boxClass: "svg-box" },
          "hy-t5": { dim: true, dropped: true, boxClass: "svg-box-err" },
          "hy-card": { text: "Skipped Foundation" }, "hy-owner": { text: "Failure Mode: Inverted Stack" },
          "hy-l1": { text: "Unreliable source pipelines" }, "hy-l2": { text: "stall ML & erode BI trust." },
          "hy-badge": { boxClass: "svg-box-err", text: "Top Tiers Stall" }
        }
      }
    ]
  });

  /* 2. FDE Ch 2.2 — End-to-End Lifecycle Flow & Undercurrents */
  const UC_IDS = ["uc-sec", "uc-dm", "uc-ops", "uc-arch", "uc-orch", "uc-swe"];
  const UC_ACTIVE = [
    ["uc-sec", "uc-dm"], ["uc-arch", "uc-sec"], ["uc-orch", "uc-ops"],
    ["uc-ops", "uc-swe", "uc-dm"], ["uc-sec", "uc-dm", "uc-arch"], UC_IDS
  ];

  register("anim-fde-lifecycle-flow", {
    title: "Data Engineering Lifecycle Flow, Reverse ETL & Undercurrents",
    viewBox: "0 0 760 264",
    svgBody: `
      <g class="anim-node" data-el="lf-s0"><rect x="18" y="34" width="128" height="62" rx="7" class="svg-seq-1"/><text x="82" y="61" text-anchor="middle" class="svg-label">1. Generation</text><text x="82" y="80" text-anchor="middle" class="svg-muted">Apps, IoT, APIs</text></g>
      <g class="anim-node" data-el="lf-s1"><rect x="166" y="34" width="128" height="62" rx="7" class="svg-seq-2"/><text x="230" y="61" text-anchor="middle" class="svg-label">2. Storage</text><text x="230" y="80" text-anchor="middle" class="svg-muted">Hot / Warm / Cold</text></g>
      <g class="anim-node" data-el="lf-s2"><rect x="314" y="34" width="128" height="62" rx="7" class="svg-seq-3"/><text x="378" y="61" text-anchor="middle" class="svg-label">3. Ingestion</text><text x="378" y="80" text-anchor="middle" class="svg-muted">Batch / Stream</text></g>
      <g class="anim-node" data-el="lf-s3"><rect x="462" y="34" width="128" height="62" rx="7" class="svg-seq-4"/><text x="526" y="61" text-anchor="middle" class="svg-label">4. Transform</text><text x="526" y="80" text-anchor="middle" class="svg-muted">Model &amp; Enrich</text></g>
      <g class="anim-node" data-el="lf-s4"><rect x="610" y="34" width="132" height="62" rx="7" class="svg-seq-5"/><text x="676" y="61" text-anchor="middle" class="svg-label">5. Serving</text><text x="676" y="80" text-anchor="middle" class="svg-muted">BI / ML / RevETL</text></g>

      <line x1="146" y1="65" x2="164" y2="65" class="svg-line-accent anim-flow-dash"/>
      <line x1="294" y1="65" x2="312" y2="65" class="svg-line-accent anim-flow-dash"/>
      <line x1="442" y1="65" x2="460" y2="65" class="svg-line-accent anim-flow-dash"/>
      <line x1="590" y1="65" x2="608" y2="65" class="svg-line-accent anim-flow-dash"/>

      <g class="anim-node" data-el="lf-pkt">
        <rect x="44" y="10" width="76" height="20" rx="4" class="svg-pill-accent"/>
        <text x="82" y="24" text-anchor="middle" class="svg-pill-text" data-dyn>RAW EVENT</text>
      </g>

      <g class="anim-node" data-el="lf-retl">
        <path d="M 676 98 L 676 122 L 82 122 L 82 100" class="svg-line-ok anim-flow-dash"/>
        <rect x="278" y="110" width="204" height="22" rx="4" class="svg-box-ok"/>
        <text x="380" y="125" text-anchor="middle" class="svg-mono-sm svg-text-ok">Reverse ETL Feedback Loop</text>
      </g>

      <rect x="18" y="146" width="724" height="104" rx="8" class="svg-box-subtle"/>
      <text x="380" y="166" text-anchor="middle" class="svg-title">Six Continuous Undercurrents (Active Across Every Stage)</text>
      <g class="anim-node" data-el="uc-sec"><rect x="32" y="178" width="224" height="28" rx="5" class="svg-box"/><text x="144" y="196" text-anchor="middle" class="svg-mono-sm">Security (Least Privilege)</text></g>
      <g class="anim-node" data-el="uc-dm"><rect x="268" y="178" width="224" height="28" rx="5" class="svg-box"/><text x="380" y="196" text-anchor="middle" class="svg-mono-sm">Data Management &amp; Lineage</text></g>
      <g class="anim-node" data-el="uc-ops"><rect x="504" y="178" width="224" height="28" rx="5" class="svg-box"/><text x="616" y="196" text-anchor="middle" class="svg-mono-sm">DataOps &amp; Observability</text></g>
      <g class="anim-node" data-el="uc-arch"><rect x="32" y="212" width="224" height="28" rx="5" class="svg-box"/><text x="144" y="230" text-anchor="middle" class="svg-mono-sm">Data Architecture</text></g>
      <g class="anim-node" data-el="uc-orch"><rect x="268" y="212" width="224" height="28" rx="5" class="svg-box"/><text x="380" y="230" text-anchor="middle" class="svg-mono-sm">Orchestration (DAGs)</text></g>
      <g class="anim-node" data-el="uc-swe"><rect x="504" y="212" width="224" height="28" rx="5" class="svg-box"/><text x="616" y="230" text-anchor="middle" class="svg-mono-sm">Software Engineering</text></g>
    `,
    steps: [
      { label: "Stage 1 — Generation", text: "Operational databases, SaaS tools, and IoT sensors emit raw records. Security and Data Management classify PII and schemas right at inception." },
      { label: "Stage 2 — Storage", text: "Storage underlies every other stage—matching Hot, Lukewarm, and Cold tiers to access latency while enforcing encryption and retention." },
      { label: "Stage 3 — Ingestion", text: "Batch schedules, CDC, or event streams move data out of sources without causing OLTP contention, coordinated by Orchestration and DataOps." },
      { label: "Stage 4 — Transformation", text: "Version-controlled SQL and Python models clean, join, and featurize raw records under CI/CD testing and automated observability checks." },
      { label: "Stage 5 — Serving & Reverse ETL", text: "Curated data powers BI dashboards and ML models—and Reverse ETL feeds scored insights directly back into CRM and operational source systems." },
      { label: "Continuous Undercurrents", text: "All six undercurrents run continuously beneath every hop; neglecting any one (like Security or DataOps) breaks trust across the entire lifecycle." }
    ],
    apply(svg, step, setEl) {
      const pktX = [0, 148, 296, 444, 594, 296][step];
      const pktTxt = ["RAW EVENT", "STORED", "INGESTED", "MODELED", "SERVED", "GOVERNED"][step];
      setEl(svg, "lf-pkt", { hidden: step === 5, tx: pktX, text: pktTxt });
      setEl(svg, "lf-retl", { hidden: step < 4 });
      for (let i = 0; i < 5; i++) setEl(svg, `lf-s${i}`, { dim: step < 5 && i !== step, highlight: step === 5 || i === step });
      UC_IDS.forEach((id) => {
        const on = UC_ACTIVE[step].includes(id);
        setEl(svg, id, { dim: !on, boxClass: on ? "svg-box-accent" : "svg-box" });
      });
    }
  });
})();
