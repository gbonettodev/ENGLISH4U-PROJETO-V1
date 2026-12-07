-- Concede ao backend (que usa a chave secreta apenas no servidor) as permissões
-- necessárias para ler o catálogo e gerir contas/questões pela Data API.
-- O Web e o Mobile continuam sem credenciais diretas do Supabase.

BEGIN;

GRANT USAGE ON SCHEMA public TO service_role;

GRANT SELECT ON TABLE
  public.usuarios,
  public.vestibulares,
  public.topicos,
  public.dificuldade,
  public.questoes,
  public.vw_questoes
TO service_role;

GRANT INSERT ON TABLE public.usuarios, public.questoes TO service_role;
GRANT UPDATE, DELETE ON TABLE public.questoes TO service_role;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO service_role;

COMMIT;
