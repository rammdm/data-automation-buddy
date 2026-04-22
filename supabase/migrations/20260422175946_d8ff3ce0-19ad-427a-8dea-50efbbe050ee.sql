DROP POLICY IF EXISTS "Auth update lotes" ON public.lotes;
CREATE POLICY "Creator or admin update lotes" ON public.lotes
  FOR UPDATE TO authenticated
  USING (auth.uid() = created_by OR public.has_role(auth.uid(),'admin'))
  WITH CHECK (auth.uid() = created_by OR public.has_role(auth.uid(),'admin'));