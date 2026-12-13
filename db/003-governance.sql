begin;
alter table staff_roles add column if not exists owner_slot smallint;
update staff_roles set owner_slot=1 where role='SUPER_ADMIN' and owner_slot is null;
drop index if exists single_super_admin;
create unique index if not exists owner_slots on staff_roles(owner_slot);
do $$begin
 if not exists(select 1 from pg_constraint where conrelid='staff_roles'::regclass and conname='valid_owner') then
 alter table staff_roles add constraint valid_owner check(case when role='SUPER_ADMIN' then owner_slot is not null and owner_slot in(1,2) else owner_slot is null end);
 end if;
end$$;
alter table documents add column if not exists object_key text;
alter table documents alter column payload drop not null;
create table if not exists governance(id bigserial primary key,kind text not null check(kind in ('Role','Stripe test','Bank reference')),target text not null,proposal text not null,previous text,maker text not null references staff_roles(subject),checker text references staff_roles(subject),state text not null default 'Pending',created_at timestamptz default now(),decided timestamptz,check(maker<>checker));
create unique index if not exists pending_change on governance(kind,target) where state='Pending';
create table if not exists alerts(id bigserial primary key,subject text references staff_roles(subject),message text not null,created_at timestamptz default now());
create or replace function decide_change(item bigint, reviewer text, accept boolean) returns void language plpgsql as $$
declare g governance; current_value text;
begin
 select * into strict g from governance where id=item and state='Pending' for update;
 if reviewer=g.maker or (select count(*) from staff_roles where active and role='SUPER_ADMIN' and subject in (reviewer,g.maker))<>2 then raise exception 'Independent active owner required'; end if;
 if accept and g.kind='Role' then
 select role||':'||active::text into current_value from staff_roles where subject=g.target for update;
 if current_value is distinct from g.previous or current_value like 'SUPER_ADMIN:%' then raise exception 'Review current access'; end if;
 insert into staff_roles(subject,role,active) values(g.target,case when g.proposal='Revoke' then 'READ_ONLY_AUDITOR' else g.proposal end,g.proposal<>'Revoke') on conflict(subject) do update set role=excluded.role,active=excluded.active where staff_roles.role<>'SUPER_ADMIN';
 if not found then raise exception 'Protected owner'; end if;
 delete from member_sessions where owner=g.target;
 end if;
 update governance set checker=reviewer,decided=now(),state=case when not accept then 'Rejected' when g.kind='Role' then 'Applied' else 'Awaiting provider verification' end where id=item;
 insert into audit(actor,action,record) values(reviewer,g.kind||case when accept then ' approved' else ' rejected' end,item::text);
 insert into alerts(subject,message) select subject,'Decision recorded for '||g.kind||' request #'||item from staff_roles where role='SUPER_ADMIN' and active;
end$$;
revoke execute on function decide_change(bigint,text,boolean) from public;
commit;
