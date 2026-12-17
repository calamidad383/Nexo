CREATE TABLE public.plans (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 owner_id uuid NOT NULL DEFAULT auth.uid(),
 name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 80),
 price_cents integer NOT NULL CHECK (price_cents BETWEEN 0 AND 100000000),
 currency text NOT NULL DEFAULT 'USD' CHECK (currency IN ('USD','EUR','DOP')),
 duration_days integer NOT NULL DEFAULT 30 CHECK (duration_days BETWEEN 1 AND 3650),
 active boolean NOT NULL DEFAULT true,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX plans_owner_created_idx ON public.plans (owner_id, created_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.plans TO authenticated;
GRANT ALL ON public.plans TO service_role;
ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY plans_select ON public.plans FOR SELECT TO authenticated USING (owner_id = (select auth.uid()));
CREATE POLICY plans_insert ON public.plans FOR INSERT TO authenticated WITH CHECK (owner_id = (select auth.uid()));
CREATE POLICY plans_update ON public.plans FOR UPDATE TO authenticated USING (owner_id = (select auth.uid())) WITH CHECK (owner_id = (select auth.uid()));
CREATE POLICY plans_delete ON public.plans FOR DELETE TO authenticated USING (owner_id = (select auth.uid()));