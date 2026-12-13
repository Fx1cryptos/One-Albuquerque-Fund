-- Deny browser roles; only the trusted Next.js server can access Hub tables.
do $$declare t text; browser_role text; seq text; begin
 foreach t in array array['inquiries', 'sessions', 'invoices', 'audit', 'limits', 'sources', 'mail_tokens', 'oauth_states', 'posts', 'entries', 'invoice_payments', 'invoice_lines', 'members', 'member_sessions', 'opportunities', 'applications', 'agents', 'agent_runs', 'contacts', 'imports', 'staff_roles', 'documents', 'campaigns', 'gifts', 'gift_ledger', 'gift_outbox', 'org_links', 'staff_mfa', 'suppressions', 'refund_requests', 'gift_reversals', 'campaign_drafts', 'beneficiary_partners', 'allocation_requests', 'activity_reports', 'admissions', 'volunteer_service', 'mailbox_cursor', 'mailbox_changes', 'governance', 'alerts', 'permissions_log', 'sms_blocks', 'weekly', 'schedules', 'jobs', 'recipients', 'member_preferences'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from public',t);
 for browser_role in select rolname from pg_roles where rolname in ('anon','authenticated') loop
 execute format('revoke all on public.%I from %I',t,browser_role);
 end loop;
 if exists(select 1 from pg_roles where rolname='hub_runtime') then
 select pg_get_serial_sequence(format('public.%I',t),'id') into seq where exists(select 1 from information_schema.columns where table_schema='public' and table_name=t and column_name='id');
 if seq is not null then execute format('grant usage on sequence %s to hub_runtime',seq); end if;
 execute format('grant select,insert,update,delete on public.%I to hub_runtime',t);
 execute format('drop policy if exists server_only on public.%I',t);
 execute format('create policy server_only on public.%I to hub_runtime using(true) with check(true)',t);
 end if;
 end loop;
 if exists(select 1 from pg_roles where rolname='hub_runtime') then
 grant execute on function decide_change(bigint,text,boolean) to hub_runtime;
 revoke update,delete on audit,gift_ledger,gift_reversals,permissions_log,sms_blocks,suppressions from hub_runtime;
 end if;
end$$;
