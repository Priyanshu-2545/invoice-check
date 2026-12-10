-- Run once in the Supabase SQL Editor.
-- Only approved invoices are stored. The files themselves are never stored.

create table if not exists invoices (
  id              uuid primary key default gen_random_uuid(),
  vendor_name     text,
  invoice_number  text,
  -- Normalised copies, used to find duplicates however they were typed.
  vendor_key      text not null default '',
  number_key      text not null default '',
  issue_date      date,
  due_date        date,
  currency        text,
  line_items      jsonb not null default '[]',
  subtotal        numeric,
  tax             numeric,
  total           numeric,
  status          text not null
                  check (status in ('SAFE_TO_APPROVE', 'NEEDS_REVIEW', 'POSSIBLE_DUPLICATE')),
  reasons         jsonb not null default '[]',
  file_hash       text not null,
  approved_at     timestamptz,
  created_at      timestamptz not null default now()
);

-- Review trail: what the AI first read, and what was flagged on that reading.
-- "add column if not exists" also upgrades a table created by an earlier version.
alter table invoices add column if not exists original jsonb;
alter table invoices add column if not exists original_reasons jsonb not null default '[]';

create index if not exists invoices_file_hash on invoices (file_hash);
create index if not exists invoices_vendor_number on invoices (vendor_key, number_key);
create index if not exists invoices_vendor_total_date on invoices (vendor_key, total, issue_date);

-- Last line of defence against "paid twice": if two clerks approve the same
-- invoice at the same moment, the database refuses the second SAFE approval.
create unique index if not exists invoices_safe_file
  on invoices (file_hash) where status = 'SAFE_TO_APPROVE';
create unique index if not exists invoices_safe_number
  on invoices (vendor_key, number_key) where status = 'SAFE_TO_APPROVE';

-- Row level security with NO policies: the public keys can read and write
-- nothing. Only our server, using the service key, can reach this table.
alter table invoices enable row level security;

-- Newer Supabase projects do not grant table access automatically. The server
-- only ever reads and adds rows; the public roles get nothing.
grant select, insert on invoices to service_role;
