-- Deny browser roles; only the trusted Next.js server can access Hub tables.
do $$declare t text; begin
 foreach t in array array['inquiries', 'sessions', 'invoices', 'audit', 'limits', 'sources', 'mail_tokens', 'oauth_states', 'posts', 'entries', 'invoice_payments', 'invoice_lines', 'members', 'member_sessions', 'opportunities', 'applications', 'agents', 'agent_runs', 'contacts', 'imports', 'staff_roles', 'documents', 'campaigns', 'gifts', 'gift_ledger', 'gift_outbox', 'org_links', 'staff_mfa', 'suppressions', 'refund_requests', 'gift_reversals', 'campaign_drafts', 'beneficiary_partners', 'allocation_requests', 'activity_reports', 'admissions', 'volunteer_service', 'mailbox_cursor', 'mailbox_changes', 'governance', 'alerts', 'permissions_log', 'sms_blocks', 'weekly', 'schedules', 'jobs', 'recipients', 'member_preferences'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from public',t);
 if exists(select 1 from pg_roles where rolname='hub_runtime') then
 execute format('grant select,insert,update,delete on public.%I to hub_runtime',t);
 execute format('drop policy if exists server_only on public.%I',t);
 execute format('create policy server_only on public.%I to hub_runtime using(true) with check(true)',t);
 end if;
 end loop;
 if exists(select 1 from pg_roles where rolname='hub_runtime') then
 grant execute on function decide_change(bigint,text,boolean) to hub_runtime;
 revoke update,delete on audit,gift_ledger,gift_reversals from hub_runtime;
 end if;
end$$;
do $$begin if exists(select 1 from pg_roles where rolname='hub_runtime') then grant usage on sequence invoices_id_seq to hub_runtime; end if; end$$;
do $$begin if exists(select 1 from pg_roles where rolname='hub_runtime') then grant usage on sequence audit_id_seq to hub_runtime; end if; end$$;
do $$begin if exists(select 1 from pg_roles where rolname='hub_runtime') then grant usage on sequence sources_id_seq to hub_runtime; end if; end$$;
do $$begin if exists(select 1 from pg_roles where rolname='hub_runtime') then grant usage on sequence posts_id_seq to hub_runtime; end if; end$$;
do $$begin if exists(select 1 from pg_roles where rolname='hub_runtime') then grant usage on sequence entries_id_seq to hub_runtime; end if; end$$;
do $$begin if exists(select 1 from pg_roles where rolname='hub_runtime') then grant usage on sequence invoice_payments_id_seq to hub_runtime; end if; end$$;
do $$begin if exists(select 1 from pg_roles where rolname='hub_runtime') then grant usage on sequence invoice_lines_id_seq to hub_runtime; end if; end$$;
do $$begin if exists(select 1 from pg_roles where rolname='hub_runtime') then grant usage on sequence opportunities_id_seq to hub_runtime; end if; end$$;
do $$begin if exists(select 1 from pg_roles where rolname='hub_runtime') then grant usage on sequence agents_id_seq to hub_runtime; end if; end$$;
do $$begin if exists(select 1 from pg_roles where rolname='hub_runtime') then grant usage on sequence agent_runs_id_seq to hub_runtime; end if; end$$;
do $$begin if exists(select 1 from pg_roles where rolname='hub_runtime') then grant usage on sequence contacts_id_seq to hub_runtime; end if; end$$;
do $$begin if exists(select 1 from pg_roles where rolname='hub_runtime') then grant usage on sequence gift_ledger_id_seq to hub_runtime; end if; end$$;
do $$begin if exists(select 1 from pg_roles where rolname='hub_runtime') then grant usage on sequence gift_outbox_id_seq to hub_runtime; end if; end$$;
do $$begin if exists(select 1 from pg_roles where rolname='hub_runtime') then grant usage on sequence gift_reversals_id_seq to hub_runtime; end if; end$$;
do $$begin if exists(select 1 from pg_roles where rolname='hub_runtime') then grant usage on sequence campaign_drafts_id_seq to hub_runtime; end if; end$$;
do $$begin if exists(select 1 from pg_roles where rolname='hub_runtime') then grant usage on sequence beneficiary_partners_id_seq to hub_runtime; end if; end$$;
do $$begin if exists(select 1 from pg_roles where rolname='hub_runtime') then grant usage on sequence allocation_requests_id_seq to hub_runtime; end if; end$$;
do $$begin if exists(select 1 from pg_roles where rolname='hub_runtime') then grant usage on sequence activity_reports_id_seq to hub_runtime; end if; end$$;
do $$begin if exists(select 1 from pg_roles where rolname='hub_runtime') then grant usage on sequence volunteer_service_id_seq to hub_runtime; end if; end$$;
do $$begin if exists(select 1 from pg_roles where rolname='hub_runtime') then grant usage on sequence governance_id_seq to hub_runtime; end if; end$$;
do $$begin if exists(select 1 from pg_roles where rolname='hub_runtime') then grant usage on sequence alerts_id_seq to hub_runtime; end if; end$$;
do $$begin if exists(select 1 from pg_roles where rolname='hub_runtime') then grant usage on sequence permissions_log_id_seq to hub_runtime; end if; end$$;
do $$begin if exists(select 1 from pg_roles where rolname='hub_runtime') then grant usage on sequence jobs_id_seq to hub_runtime; end if; end$$;
