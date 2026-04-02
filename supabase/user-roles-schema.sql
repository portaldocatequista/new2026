-- ==================
-- USER ROLES TABLE
-- ==================

-- Table for role-based access control
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'moderator', 'user')),
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, role)
);

-- Enable RLS
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Policies
-- Everyone can read roles (to check permissions)
CREATE POLICY "Users read all roles" ON public.user_roles FOR SELECT TO authenticated USING (true);

-- Only admins can manage roles
-- Note: This assumes the 'admin' role exists in the table. 
-- In a real scenario, you'd bootstrap the first admin or use a service role.
CREATE POLICY "Admins manage roles" ON public.user_roles FOR ALL TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );
