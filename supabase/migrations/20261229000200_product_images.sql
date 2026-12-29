-- Public catalog photos only. Admin may upload/delete via the Storage API.
-- Existing buckets/objects are never overwritten by this migration.
insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('pickora-product-images','pickora-product-images',true,2097152,array['image/webp'])
on conflict (id) do nothing;

-- Public GET by known URL uses the public bucket; no public list policy.
create policy "pickora admin image list" on storage.objects
for select to authenticated
using (bucket_id='pickora-product-images' and public.is_pickora_admin());
create policy "pickora admin image insert" on storage.objects
for insert to authenticated
with check (
  bucket_id='pickora-product-images'
  and public.is_pickora_admin()
  and name ~ '^[a-z0-9]+(-[a-z0-9]+)*/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.webp$'
);
create policy "pickora admin image cleanup" on storage.objects
for delete to authenticated
using (bucket_id='pickora-product-images' and public.is_pickora_admin());
