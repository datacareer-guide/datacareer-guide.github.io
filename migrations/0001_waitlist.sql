-- The waitlist: one row per address that asked to be told when the site opens.
-- `confirmed_at` stays null until the address confirms; the page promises a
-- confirmation, so an unconfirmed row is not an invitation.
create table if not exists waitlist (
  email        text primary key,
  source       text,
  created_at   text not null default (datetime('now')),
  confirmed_at text
);

create index if not exists waitlist_created_at on waitlist (created_at);
