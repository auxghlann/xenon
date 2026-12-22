/* xenon Projects Catalog Manifest & Lazy Loader
 * End-to-end engineering case studies (moved out of Practice query table).
 */
(function () {
  "use strict";

  const CATALOG = [
    {
      id: "omnichannel-order-etl",
      title: "Omnichannel Order ETL: Raw Extracts to Star Schema",
      topic: "Data Engineering",
      difficulty: "Medium",
      estMinutes: 60,
      icon: "i-layers",
      summary: "Build an end-to-end ETL pipeline from three messy CSV extracts into a deduplicated Kimball star schema.",
      prerequisites: ["Staging deduplication", "Kimball grain", "Surrogate keys", "Late-arriving dims"],
      file: "01-omnichannel-order-etl.js"
    },
    {
      id: "billing-webhook-scd2-etl",
      title: "Event-Driven Billing ETL: Webhooks to SCD2 & MRR Fact",
      topic: "Data Engineering",
      difficulty: "Hard",
      estMinutes: 90,
      icon: "i-workflow",
      summary: "Transform an append-only subscription webhook stream into an SCD Type 2 account history dimension and monthly MRR fact table.",
      prerequisites: ["SCD Type 2", "LEAD window intervals", "As-of temporal joins", "Periodic snapshots"],
      file: "02-billing-webhook-scd2-etl.js"
    }
  ];

  const cache = Object.create(null);
  const pending = Object.create(null);

  function register(detail) {
    if (detail && detail.id) cache[detail.id] = detail;
  }

  function load(id) {
    const meta = CATALOG.find((p) => p.id === id);
    if (!meta) return Promise.reject(new Error(`Unknown project: ${id}`));
    if (cache[id]) return Promise.resolve(Object.assign({}, meta, cache[id]));
    if (pending[id]) return pending[id];

    pending[id] = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = `catalog/${meta.file}`;
      s.onload = () => {
        delete pending[id];
        if (cache[id]) resolve(Object.assign({}, meta, cache[id]));
        else reject(new Error(`Project script did not register: ${id}`));
      };
      s.onerror = () => {
        delete pending[id];
        reject(new Error(`Failed to load catalog/${meta.file}`));
      };
      document.head.appendChild(s);
    });
    return pending[id];
  }

  window.LM_PROJECTS = {
    storageKey: "xenon_projects_v1",
    legacyPracticeKey: "xenon_practice_v1",
    catalog: CATALOG,
    register,
    load
  };
})();
