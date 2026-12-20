window.LM_PRACTICE.register({
  id: "vendor-sku-normalization",
  datasetMode: "inline",
  datasetLabel: "Inline SQL (11 rows)",
  statement: "Catalog feeds from external vendors land in `raw_vendor_items` with extra whitespace, inconsistent letter casing, optional regional suffixes on SKU codes, and messy price text containing currency symbols, thousands commas, or placeholders like `N/A` and `TBD`. Build a staging projection that cleans every record *without failing on non-numeric prices*.",
  constraints: [
    "Strip leading and trailing whitespace from `raw_sku` and `vendor_email` before parsing.",
    "Split `raw_sku` on hyphens into `dept_code`, `item_code`, and `market_code`. Some SKUs include three parts (*department-item-market*) while others omit the market; uppercase both `dept_code` and `market_code`, and default missing markets to `UNSPECIFIED`.",
    "Extract `email_domain` as the **lowercased** domain portion appearing after the `@` symbol.",
    "Parse `unit_price` into a two-decimal numeric value after removing dollar signs, commas, and spaces. Any blank or non-numeric placeholder (`N/A`, `TBD`, or empty text) must safely resolve to `NULL`.",
    "Sort results by `row_id` in ascending order."
  ],
  inlineSqlLabel: "ANSI SQL Seed (raw_vendor_items: 11 rows)",
  inputSchemas: [
    {
      name: "raw_vendor_items (11 rows)",
      note: "Raw landing feed from third-party vendors with uncleaned whitespace, mixed case, optional SKU market suffixes, and non-numeric price placeholders.",
      columns: [
        { name: "row_id", type: "INT (PK)", desc: "Source feed row number" },
        { name: "raw_sku", type: "VARCHAR(50)", desc: "Hyphen-delimited SKU (`DEPT-ITEM-MARKET` or `DEPT-ITEM`) with inconsistent spaces and casing" },
        { name: "vendor_email", type: "VARCHAR(100)", desc: "Vendor contact email with inconsistent casing and surrounding whitespace" },
        { name: "raw_price_text", type: "VARCHAR(30) (NULL)", desc: "Unparsed price string (may contain `$`, commas, spaces, empty text, `N/A`, or `TBD`)" }
      ]
    }
  ],
  inlineSql: `CREATE TABLE raw_vendor_items (
    row_id         INT          NOT NULL PRIMARY KEY,
    raw_sku        VARCHAR(50)  NOT NULL,
    vendor_email   VARCHAR(100) NOT NULL,
    raw_price_text VARCHAR(30)  NULL
);

INSERT INTO raw_vendor_items (row_id, raw_sku, vendor_email, raw_price_text) VALUES
(1,  '  elec-4092-us ', '  Ops@NorthStar.IO ',       '$1,249.50'),
(2,  'HOME-0081-ca',    'sales@maplehome.ca',        ' 89.00 '),
(3,  'app-7710',        'Catalog@WearCraft.COM',     '$42.99'),
(4,  '  TOOL-3318-gb',  'support@anvil-uk.co.uk ',   '$15,400.00'),
(5,  'elec-9004-DE ',   '  orders@VoltWerk.de',      'N/A'),
(6,  'BOOK-1120',       'desk@PaperTrail.org  ',     '18.50'),
(7,  '  home-5501-jp ', 'HELP@KOTO.JP',              ''),
(8,  'AUDIO-6240-us',   'billing@soundlab.io',       '$320'),
(9,  'app-0409-au  ',   '  team@SouthernHem.com.au', ' $1,050.25 '),
(10, 'TOOL-8821',       'vendor@ironworks.net',      'TBD'),
(11, '  ELEC-1005-ca ', 'returns@NorthStar.IO',      '$0.99');`,
  outputGrain: "1 row per raw_vendor_items row (11 rows). Ordered by row_id ASC.",
  outputSchema: [
    { col: "row_id", type: "INT", rule: "Source row identifier" },
    { col: "dept_code", type: "VARCHAR", rule: "Uppercase first SKU segment before first '-'" },
    { col: "item_code", type: "VARCHAR", rule: "Second SKU segment (4-digit code)" },
    { col: "market_code", type: "VARCHAR", rule: "Uppercase third segment, or 'UNSPECIFIED' when absent" },
    { col: "email_domain", type: "VARCHAR", rule: "Lowercased domain strictly after '@'" },
    { col: "unit_price", type: "DECIMAL(10,2) (nullable)", rule: "Parsed numeric price or NULL if invalid/empty" }
  ],
  expectedResult: {
    title: "Expected Output",
    cols: ["row_id", "dept_code", "item_code", "market_code", "email_domain", "unit_price"],
    rows: [
      ["1", "ELEC", "4092", "US", "northstar.io", "1249.50"],
      ["2", "HOME", "0081", "CA", "maplehome.ca", "89.00"],
      ["3", "APP", "7710", "UNSPECIFIED", "wearcraft.com", "42.99"],
      ["4", "TOOL", "3318", "GB", "anvil-uk.co.uk", "15400.00"],
      ["5", "ELEC", "9004", "DE", "voltwerk.de", "NULL"],
      ["6", "BOOK", "1120", "UNSPECIFIED", "papertrail.org", "18.50"],
      ["7", "HOME", "5501", "JP", "koto.jp", "NULL"],
      ["8", "AUDIO", "6240", "US", "soundlab.io", "320.00"],
      ["9", "APP", "0409", "AU", "southernhem.com.au", "1050.25"],
      ["10", "TOOL", "8821", "UNSPECIFIED", "ironworks.net", "NULL"],
      ["11", "ELEC", "1005", "CA", "northstar.io", "0.99"]
    ]
  },
  hints: [
    {
      title: "Hint 1 — Stage the cleanup in a CTE first",
      body: "Normalize UPPER(TRIM(raw_sku)), LOWER(TRIM(vendor_email)), and REPLACE(REPLACE(TRIM(raw_price_text), '$', ''), ',', '') in a first CTE so your delimiter indexes are calculated once against clean strings."
    },
    {
      title: "Hint 2 — Splitting 2-segment vs 3-segment SKUs",
      body: "Find the first hyphen (p1), take the remainder after p1, then search for a second hyphen (p2) inside that remainder. If p2 > 0, split into item_code and market_code; otherwise item_code is the whole remainder and market_code is 'UNSPECIFIED'."
    },
    {
      title: "Hint 3 — Safe numeric parsing across SQL dialects",
      body: "Use TRY_CAST(... AS DECIMAL(10,2)) in SQL Server/DuckDB, or guard with a regex/CASE check before CAST in PostgreSQL/SQLite so 'N/A', 'TBD', and '' resolve cleanly to NULL."
    }
  ]
});
