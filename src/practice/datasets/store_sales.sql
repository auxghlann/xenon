-- Dataset: store_sales.sql
-- Problem #02: Store Margin & High-Return Category Audit
-- 36 POS transaction rows across 5 categories (ANSI SQL compatible)

CREATE TABLE pos_transactions (
    txn_id       INT           NOT NULL PRIMARY KEY,
    store_code   VARCHAR(10)   NOT NULL,
    category     VARCHAR(30)   NOT NULL,
    txn_type     VARCHAR(10)   NOT NULL, -- 'SALE' or 'RETURN'
    gross_amount DECIMAL(10,2) NOT NULL,
    cost_amount  DECIMAL(10,2) NOT NULL,
    txn_date     DATE          NOT NULL
);

INSERT INTO pos_transactions (txn_id, store_code, category, txn_type, gross_amount, cost_amount, txn_date) VALUES
(1001, 'NYC-01', 'Electronics', 'SALE',   420.00, 290.00, '2025-02-01'),
(1002, 'NYC-01', 'Electronics', 'SALE',   310.00, 215.00, '2025-02-02'),
(1003, 'CHI-02', 'Electronics', 'SALE',   580.00, 395.00, '2025-02-03'),
(1004, 'AUS-03', 'Electronics', 'SALE',   260.00, 180.00, '2025-02-04'),
(1005, 'CHI-02', 'Electronics', 'SALE',   390.00, 265.00, '2025-02-05'),
(1006, 'NYC-01', 'Electronics', 'RETURN', 310.00, 215.00, '2025-02-06'),
(1007, 'AUS-03', 'Electronics', 'RETURN', 260.00, 180.00, '2025-02-08'),
(1008, 'NYC-01', 'Electronics', 'SALE',   440.00, 300.00, '2025-02-10'),

(1009, 'NYC-01', 'Apparel',     'SALE',   180.00,  72.00, '2025-02-01'),
(1010, 'CHI-02', 'Apparel',     'SALE',   220.00,  88.00, '2025-02-02'),
(1011, 'AUS-03', 'Apparel',     'SALE',   150.00,  60.00, '2025-02-03'),
(1012, 'NYC-01', 'Apparel',     'SALE',   240.00,  96.00, '2025-02-04'),
(1013, 'CHI-02', 'Apparel',     'SALE',   190.00,  76.00, '2025-02-05'),
(1014, 'AUS-03', 'Apparel',     'SALE',   210.00,  84.00, '2025-02-06'),
(1015, 'NYC-01', 'Apparel',     'RETURN', 180.00,  72.00, '2025-02-07'),
(1016, 'CHI-02', 'Apparel',     'RETURN', 190.00,  76.00, '2025-02-08'),
(1017, 'AUS-03', 'Apparel',     'RETURN', 150.00,  60.00, '2025-02-09'),
(1018, 'NYC-01', 'Apparel',     'SALE',   160.00,  64.00, '2025-02-11'),

(1019, 'NYC-01', 'Home',        'SALE',   210.00, 105.00, '2025-02-01'),
(1020, 'CHI-02', 'Home',        'SALE',   175.00,  88.00, '2025-02-03'),
(1021, 'AUS-03', 'Home',        'SALE',   295.00, 148.00, '2025-02-04'),
(1022, 'NYC-01', 'Home',        'SALE',   320.00, 160.00, '2025-02-07'),
(1023, 'CHI-02', 'Home',        'SALE',   140.00,  70.00, '2025-02-09'),
(1024, 'AUS-03', 'Home',        'RETURN', 140.00,  70.00, '2025-02-12'),

(1025, 'NYC-01', 'Books',       'SALE',    95.00,  42.00, '2025-02-02'),
(1026, 'CHI-02', 'Books',       'SALE',   115.00,  51.00, '2025-02-04'),
(1027, 'AUS-03', 'Books',       'SALE',   130.00,  58.00, '2025-02-06'),
(1028, 'NYC-01', 'Books',       'SALE',    85.00,  38.00, '2025-02-08'),
(1029, 'CHI-02', 'Books',       'SALE',   145.00,  65.00, '2025-02-10'),
(1030, 'AUS-03', 'Books',       'SALE',    90.00,  40.00, '2025-02-12'),

(1031, 'NYC-01', 'Accessories', 'SALE',    65.00,  20.00, '2025-02-03'),
(1032, 'CHI-02', 'Accessories', 'SALE',    85.00,  26.00, '2025-02-05'),
(1033, 'AUS-03', 'Accessories', 'SALE',    70.00,  21.00, '2025-02-08'),
(1034, 'NYC-01', 'Accessories', 'SALE',    90.00,  27.00, '2025-02-11'),

(1035, 'NYC-01', 'Audio',       'SALE',   350.00, 210.00, '2025-02-05'),
(1036, 'CHI-02', 'Audio',       'SALE',   400.00, 240.00, '2025-02-09');
