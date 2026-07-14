-- Assign admin role to nicolas.trochoux@gmail.com
INSERT INTO public.user_roles (user_id, role)
VALUES ('0b691c08-bd23-424b-9ada-7e655df28b50', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;