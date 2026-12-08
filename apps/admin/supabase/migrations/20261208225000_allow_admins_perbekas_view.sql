insert into public.modules (slug, display_name, description, icon, color_from, color_to)
values (
  'perbekas',
  'PERBEKAS',
  'Skim pengurusan jenazah PERBEKAS untuk ahli dan keluarga.',
  'building2',
  '#090943',
  '#1e3a8a'
)
on conflict (slug) do update
set display_name = excluded.display_name,
    description = excluded.description,
    icon = excluded.icon,
    color_from = excluded.color_from,
    color_to = excluded.color_to;

drop policy if exists "perbekas_admin_select" on public.submissions;
create policy "perbekas_admin_select" on public.submissions
  for select using (
    module_id = (
      select id
      from public.modules
      where slug = 'perbekas'
    )
    and exists (
      select 1
      from public.admin_roles
      where user_id = auth.uid()
    )
  );
