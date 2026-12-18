CREATE TABLE public.discord_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL UNIQUE,
  code_hash text NOT NULL,
  code_expires_at timestamptz NOT NULL,
  guild_id text UNIQUE,
  linked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX discord_links_code_hash_idx ON public.discord_links (code_hash);
GRANT SELECT, DELETE ON public.discord_links TO authenticated;
GRANT INSERT (owner_id, code_hash, code_expires_at) ON public.discord_links TO authenticated;
GRANT UPDATE (code_hash, code_expires_at) ON public.discord_links TO authenticated;
GRANT ALL ON public.discord_links TO service_role;
ALTER TABLE public.discord_links ENABLE ROW LEVEL SECURITY;
CREATE POLICY discord_links_select ON public.discord_links FOR SELECT TO authenticated USING (owner_id = (select auth.uid()));
CREATE POLICY discord_links_insert ON public.discord_links FOR INSERT TO authenticated WITH CHECK (owner_id = (select auth.uid()));
CREATE POLICY discord_links_update ON public.discord_links FOR UPDATE TO authenticated USING (owner_id = (select auth.uid())) WITH CHECK (owner_id = (select auth.uid()));
CREATE POLICY discord_links_delete ON public.discord_links FOR DELETE TO authenticated USING (owner_id = (select auth.uid()));