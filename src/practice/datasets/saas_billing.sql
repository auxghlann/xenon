-- Dataset: saas_billing.sql
-- Problem #05: Monthly Subscription Cohort Revenue & Active Renewal Rate
-- 14 customers + 34 invoices = 48 rows (ANSI SQL compatible)

CREATE TABLE customers (
    customer_id INT         NOT NULL PRIMARY KEY,
    signup_date DATE        NOT NULL,
    plan_tier   VARCHAR(20) NOT NULL
);

CREATE TABLE invoices (
    invoice_id     INT           NOT NULL PRIMARY KEY,
    customer_id    INT           NOT NULL,
    billing_month  DATE          NOT NULL, -- First day of billing month (YYYY-MM-01)
    amount_usd     DECIMAL(10,2) NOT NULL,
    invoice_status VARCHAR(10)   NOT NULL, -- 'PAID', 'FAILED', 'VOID'
    FOREIGN KEY (customer_id) REFERENCES customers (customer_id)
);

INSERT INTO customers (customer_id, signup_date, plan_tier) VALUES
(1,  '2024-11-04', 'Starter'),
(2,  '2024-11-11', 'Growth'),
(3,  '2024-11-18', 'Starter'),
(4,  '2024-11-26', 'Enterprise'),
(5,  '2024-11-29', 'Starter'),
(6,  '2024-12-03', 'Growth'),
(7,  '2024-12-09', 'Starter'),
(8,  '2024-12-15', 'Growth'),
(9,  '2024-12-22', 'Enterprise'),
(10, '2025-01-02', 'Starter'),
(11, '2025-01-10', 'Growth'),
(12, '2025-01-17', 'Starter'),
(13, '2025-01-21', 'Growth'),
(14, '2025-01-28', 'Enterprise');

INSERT INTO invoices (invoice_id, customer_id, billing_month, amount_usd, invoice_status) VALUES
-- 2024-11 cohort
(501,  1, '2024-11-01',  49.00, 'PAID'),
(502,  1, '2024-12-01',  49.00, 'PAID'),
(503,  1, '2025-01-01',  49.00, 'PAID'),
(504,  2, '2024-11-01', 199.00, 'PAID'),
(505,  2, '2024-11-01',  50.00, 'PAID'),   -- mid-month add-on invoice in month 0
(506,  2, '2024-12-01', 199.00, 'FAILED'),
(507,  2, '2025-01-01', 199.00, 'PAID'),   -- reactivated in month 2 (outside 60d window)
(508,  3, '2024-11-01',  49.00, 'PAID'),
(509,  3, '2024-12-01',  49.00, 'PAID'),
(510,  4, '2024-11-01', 499.00, 'PAID'),
(511,  4, '2024-12-01', 499.00, 'PAID'),
(512,  4, '2024-12-01', 100.00, 'VOID'),   -- voided adjustment, must be excluded
-- Customer 5 signed up in 2024-11 but never completed payment

-- 2024-12 cohort (crosses year boundary 2024-12 -> 2025-01)
(513,  6, '2024-12-01', 199.00, 'PAID'),
(514,  6, '2025-01-01', 199.00, 'PAID'),
(515,  6, '2025-02-01', 199.00, 'PAID'),
(516,  7, '2024-12-01',  49.00, 'PAID'),
(517,  7, '2025-01-01',  49.00, 'FAILED'),
(518,  8, '2024-12-01', 199.00, 'VOID'),   -- did not pay in month 0
(519,  8, '2025-01-01', 199.00, 'PAID'),   -- paid in month 1
(520,  9, '2024-12-01', 499.00, 'PAID'),
(521,  9, '2025-01-01', 499.00, 'PAID'),
(522,  9, '2025-01-01',  75.00, 'PAID'),   -- seat add-on in month 1
(523,  9, '2025-02-01', 574.00, 'PAID'),

-- 2025-01 cohort
(524, 10, '2025-01-01',  49.00, 'PAID'),
(525, 10, '2025-02-01',  49.00, 'PAID'),
(526, 11, '2025-01-01', 199.00, 'PAID'),
(527, 11, '2025-02-01', 199.00, 'PAID'),
(528, 11, '2025-03-01', 199.00, 'PAID'),
(529, 12, '2025-01-01',  49.00, 'FAILED'),
(530, 12, '2025-02-01',  49.00, 'FAILED'),
(531, 13, '2025-01-01', 199.00, 'PAID'),
(532, 13, '2025-02-01', 199.00, 'VOID'),
(533, 14, '2025-01-01', 499.00, 'PAID'),
(534, 14, '2025-02-01', 499.00, 'PAID');
