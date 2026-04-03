insert into public.profiles (full_name, cpf, cargo, role) values
('Administrador', '00000000000', 'Supervisor', 'admin')
on conflict (cpf) do nothing;
