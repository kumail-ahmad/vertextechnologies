-- Register the primary admin user in public.admin_users
INSERT INTO public.admin_users (user_id, email)
VALUES ('39f88521-9ca6-4af3-bfa7-e10b4691cffa', 'kumailahmad217@gmail.com')
ON CONFLICT (user_id) DO UPDATE SET email = EXCLUDED.email;
