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
