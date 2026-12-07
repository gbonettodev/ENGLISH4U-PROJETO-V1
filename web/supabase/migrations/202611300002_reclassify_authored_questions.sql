-- As 30 questões carregadas são exercícios autorais, sem prova/ano de origem verificados.
-- A classificação anterior como ENEM/FUVEST/UNICAMP atribuía uma origem não confirmada.
BEGIN;

INSERT INTO public.vestibulares (nome, ano)
VALUES ('Prática autoral', 2026)
ON CONFLICT (nome, ano) DO NOTHING;

UPDATE public.questoes AS q
SET vestibular_id = v.idv,
    atualizado_em = now()
FROM public.vestibulares AS v
WHERE q.codigo_importacao LIKE 'english4u-sql-legacy-%'
  AND v.nome = 'Prática autoral'
  AND v.ano = 2026;

COMMIT;
