begin;
alter table agents drop constraint if exists agents_provider_check;
alter table agents add constraint agents_provider_check check(provider in ('gemini','ollama','cloud'));
alter table agents add column if not exists capability text default 'Research';
alter table agent_runs add column if not exists question text;
alter table agent_runs add column if not exists answer text;
alter table agent_runs add column if not exists tokens integer;
alter table agent_runs add column if not exists evaluation text check(evaluation in ('Useful','Needs correction'));
alter table inquiries add column if not exists assigned_to text references staff_roles(subject);
alter table opportunities add column if not exists budget bigint check(budget>=0);
alter table opportunities add column if not exists event_at timestamptz;
create index if not exists approved_search on sources using gin(to_tsvector('english',title||' '||body)) where status='Approved';
create or replace function hub_run_history() returns trigger language plpgsql as $$begin
 insert into audit(actor,action,record) values(new.actor,'Agent #'||new.agent||' · '||new.status||coalesce(' · '||new.evaluation,''),new.id::text);return new;
end$$;
create or replace trigger log_run after insert or update on agent_runs for each row execute function hub_run_history();
commit;
