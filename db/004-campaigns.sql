begin;
insert into campaigns values
 ('housing','Community','Housing and homelessness support',null,null,'Open'),
 ('workforce','Community','Workforce development',null,null,'Open'),
 ('youth','Community','Youth opportunities',null,null,'Open'),
 ('clothing','Community','Clothing and community assistance',null,null,'Open'),
 ('tuesday','Community','One ABQ Tuesday Giving',null,null,'Open') on conflict do nothing;
alter table contacts add column if not exists phone text;
alter table contacts add column if not exists organization text;
alter table contacts add column if not exists tags text;
create unique index if not exists contact_phone on contacts(phone) where phone is not null;
create table if not exists permissions_log(id bigserial primary key,contact bigint references contacts(id),channel text not null check(channel in ('Email','SMS')),address text not null,allowed boolean not null,evidence text not null,actor text not null,at timestamptz default now());
create table if not exists sms_blocks(phone text primary key,reason text not null,at timestamptz default now());
create table if not exists weekly(id boolean primary key default true check(id),title text not null,subject text not null,body text not null,sms text not null,segment text not null default '',feature text references campaigns(slug) default 'general',starts date,ends date,hour int default 9 check(hour between 0 and 23),author text default 'Initial draft',levels text default '10,25,50,100',check(ends>=starts));
insert into weekly(title,subject,body,sms) values('One Albuquerque. One Community. Give Back This Tuesday.','This Tuesday, Be Part of Something Good in Albuquerque',$body$Hello,

A stronger Albuquerque begins when we look out for one another.

At One Albuquerque Fund, we believe that every person deserves an opportunity to live with dignity, access support and build a better future.

Your generosity helps support community assistance, housing and homelessness initiatives, workforce opportunities, youth programmes, clothing collections and other approved charitable efforts.

This Tuesday, we invite you to be part of our One ABQ Tuesday Giving movement.

Whether you give $10, $25, $50, $100 or an amount meaningful to you, your contribution can help strengthen our community.

Every contribution matters. Every act of generosity makes a difference.

Give back today and help us build a stronger Albuquerque together.

Donate securely:
[INSERT VERIFIED DONATION LINK]

Thank you for believing in our community.

One Albuquerque Fund
One Albuquerque. One Community.

You are receiving this message because you have subscribed to communications from One Albuquerque Fund. Manage your preferences or unsubscribe using the provided link.$body$,$sms$One Albuquerque. One Community. Give back this Tuesday! Support One ABQ's approved community initiatives. Donate securely: [VERIFIED SHORT LINK]. Reply STOP to opt out.$sms$) on conflict do nothing;
create table if not exists schedules(name text primary key,cadence text not null check(cadence in ('Daily','Weekly','Monthly','Event')),enabled boolean default false);
insert into schedules(name,cadence) values ('Executive brief','Daily'),('Fundraising','Daily'),('Assistance','Daily'),('Grant deadlines','Daily'),('Volunteer tasks','Daily'),('Tuesday Giving','Weekly'),('Donor engagement','Weekly'),('Volunteer activity','Weekly'),('Program performance','Weekly'),('Financial summary','Monthly'),('Fundraising review','Monthly'),('Grant progress','Monthly'),('Program review','Monthly'),('Payment event','Event'),('New inquiry','Event'),('Opportunity','Event'),('Unsubscribe','Event'),('Staff sign-in','Event') on conflict do nothing;
create table if not exists jobs(id bigserial primary key,name text references schedules(name),period text not null,created_at timestamptz default now(),snapshot jsonb not null,state text default 'Prepared',actor text not null,checker text,unique(name,period));
create table if not exists recipients(job bigint references jobs(id),contact bigint references contacts(id),channel text not null,proof bigint references permissions_log(id),primary key(job,contact,channel));
create or replace function eligible(segment text) returns table(contact bigint,channel text,proof bigint) language sql stable security invoker as $$
 with latest as(select distinct on(p.contact,p.channel) p.* from permissions_log p order by p.contact,p.channel,p.id desc)
 select c.id,p.channel,p.id from contacts c join latest p on p.contact=c.id where p.allowed and (segment='' or segment=c.kind) and
 ((p.channel='Email' and c.email=p.address and c.email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' and c.consent='Granted' and not exists(select from suppressions s where s.email=c.email)) or
 (p.channel='SMS' and c.phone=p.address and c.phone ~ '^\+1[2-9][0-9]{2}[2-9][0-9]{6}$' and not exists(select from sms_blocks b where b.phone=c.phone)))
$$;
create or replace function prepare_reports(at_time timestamptz,initiator text) returns integer language plpgsql as $$
declare local_time timestamp:=at_time at time zone 'America/Denver'; w weekly; rule schedules; job_id bigint; n int:=0; data jsonb;
begin
 select * into strict w from weekly;
 for rule in select * from schedules where enabled and cadence<>'Event' for update skip locked loop
 if rule.cadence='Weekly' and extract(isodow from local_time)<>2 or rule.cadence='Monthly' and extract(day from local_time)<>1 or extract(hour from local_time)<w.hour then continue;end if;
 if rule.name='Tuesday Giving' then
 if local_time::date<w.starts or local_time::date>w.ends or not exists(select from campaigns where slug='tuesday' and state='Open') then continue; end if;
 data:=to_jsonb(w);
 else
 select jsonb_build_object('Open inquiries',(select count(*) from inquiries where status='New'),'Grants due within 7 days',(select count(*) from opportunities where kind='Grant' and deadline between local_time::date and local_time::date+7),'Volunteer minutes',(select coalesce(sum(minutes),0) from volunteer_service),'Applications',(select count(*) from applications),'Donors',(select count(distinct owner_id) from gifts join gift_ledger on gifts.id=gift_ledger.gift),'Net test cents',(select coalesce(sum(cents),0) from gift_ledger)-(select coalesce(sum(cents),0) from gift_reversals)) into data;
 end if;
 insert into jobs(name,period,snapshot,actor) values(rule.name,to_char(local_time,'YYYY-MM-DD'),data,initiator) on conflict do nothing returning id into job_id;
 if job_id is not null then
 if rule.name='Tuesday Giving' then insert into recipients select job_id,e.* from eligible(w.segment) e;end if;
 insert into audit(actor,action,record) values(initiator,'prepare '||rule.name,job_id::text);n:=n+1;
 end if;
 end loop;return n;
end$$;
create or replace function queue_event() returns trigger language plpgsql as $$
begin
 insert into jobs(name,period,snapshot,actor) select name,gen_random_uuid()::text,jsonb_build_object('Event',name,'Source',tg_table_name,'Time',now()),'system' from schedules where enabled and name=tg_argv[0];return new;
end$$;
create or replace trigger payment_event after insert on gift_outbox for each row execute function queue_event('Payment event');
create or replace trigger new_inquiry after insert on inquiries for each row execute function queue_event('New inquiry');
create or replace trigger new_opportunity after insert on opportunities for each row execute function queue_event('Opportunity');
create or replace trigger optout after insert on suppressions for each row execute function queue_event('Unsubscribe');
create or replace trigger sms_optout after insert on sms_blocks for each row execute function queue_event('Unsubscribe');
create or replace trigger staff_entry after insert on alerts for each row when (new.message like 'Google sign-in%') execute function queue_event('Staff sign-in');
revoke execute on function prepare_reports(timestamptz,text),eligible(text),queue_event() from public;
do $$begin if exists(select from pg_roles where rolname='hub_runtime') then grant execute on function prepare_reports(timestamptz,text),eligible(text) to hub_runtime;end if;end$$;
create table if not exists member_preferences(subject text primary key references members(id),display_name text not null,campaign text references campaigns(slug),frequency text check(frequency in ('once','week','month','year')));
commit;
