-- 63: (1) the big screen can be used without signing in, (2) new members need no approval any more. Safe to run twice.

-- (1) Visitors may READ the published songs, the temple program and the books added in Admin > Books.
-- They can change nothing, and nothing about members is opened.
do $$
declare t text;
begin
  foreach t in array array['songbook', 'temple_program', 'library_books'] loop
    if to_regclass('public.' || t) is not null then
      execute format('grant select on public.%I to anon', t);
      execute format('drop policy if exists "visitors read published" on public.%I', t);
      execute format('create policy "visitors read published" on public.%I for select to anon using (published)', t);
    end if;
  end loop;
end $$;

-- (2) Whoever registers is a member at once. An admin can still delete an account.
create or replace function public.no_approval()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.approval = 'pending' then
    new.approval := 'approved';
    if new.role = 'pending' then new.role := 'member'; end if;
  end if;
  return new;
end $$;
drop trigger if exists no_approval on public.profiles;
create trigger no_approval before insert on public.profiles for each row execute function public.no_approval();

-- Those who are still waiting are let in. Accounts that were rejected or closed stay as they are.
update public.profiles set approval = 'approved', role = case when role = 'pending' then 'member' else role end where approval = 'pending';

notify pgrst, 'reload schema';
select 'Done. Still waiting for approval: ' || count(*) as result from public.profiles where approval = 'pending';
