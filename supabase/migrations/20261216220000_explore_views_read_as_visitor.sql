create schema if not exists explore;
revoke all on schema explore from public;
grant usage on schema explore to anon, authenticated;

create or replace view explore.item_ratings as
  select r.item_id,
         round(avg(r.stars), 1)::double precision as average,
         count(*)::integer as count
  from public.public_ratings r
  join public.public_items i on i.id = r.item_id and not i.hidden
  group by r.item_id;

create or replace view explore.authors as
  select a.author_id as id,
         case when p.public and p.name <> '' then p.name end as name,
         case when p.public then p.avatar end as avatar
  from (select distinct author_id from public.public_items where not hidden) a
  left join public.learner_profiles p on p.id = a.author_id;

revoke all on explore.item_ratings, explore.authors from public;
grant select on explore.item_ratings, explore.authors to anon, authenticated;

create or replace view public.public_item_ratings with (security_invoker = true) as
  select item_id, average, count from explore.item_ratings;
alter view public.public_item_ratings set (security_invoker = true);

create or replace view public.public_authors with (security_invoker = true) as
  select id, name, avatar from explore.authors;
alter view public.public_authors set (security_invoker = true);
