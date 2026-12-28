-- Lets a signed-in user delete their own account, and only their own.
-- Safe to run again: it replaces the function and sets the same permissions.
--
-- The app removes the profile photo first, through the Storage API. Deleting
-- the row here would leave the file behind, so the function refuses to run
-- while a photo is left.

create or replace function public.delete_own_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'You must be logged in to delete your account.';
  end if;

  if exists (
    select 1 from storage.objects
    where bucket_id = 'avatars' and name like uid::text || '/%'
  ) then
    raise exception 'Your profile photo could not be deleted. Please try again.';
  end if;

  delete from public.flights where user_id = uid;
  delete from public.deleted_accounts where user_id = uid;
  delete from auth.users where id = uid;
end;
$$;

revoke execute on function public.delete_own_account() from public, anon;
grant execute on function public.delete_own_account() to authenticated;
