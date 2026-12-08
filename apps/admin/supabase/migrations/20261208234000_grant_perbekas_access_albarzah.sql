do $migration$
declare
  target_user_id uuid;
  target_module_id uuid;
begin
  select id
  into target_user_id
  from auth.users
  where lower(email) = 'albarzah@mysakinahpro.com'
  limit 1;

  if target_user_id is null then
    raise exception 'Admin account albarzah@mysakinahpro.com was not found in auth.users';
  end if;

  select id
  into target_module_id
  from public.modules
  where slug = 'perbekas';

  if target_module_id is null then
    raise exception 'PERBEKAS module was not found; apply the PERBEKAS module migration first';
  end if;

  insert into public.admin_roles (user_id, module_id, role)
  values (target_user_id, target_module_id, 'editor')
  on conflict (user_id, module_id) do update
  set role = case
    when public.admin_roles.role = 'super' then 'super'
    else excluded.role
  end;
end;
$migration$;
