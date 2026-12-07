-- Separa vestibular de ano, preserva temas em um único campo e marca
-- conteúdo criado pelo projeto sem atribuir uma prova/ano inexistentes.
BEGIN;

-- A view antiga depende das colunas que serão removidas.
DROP VIEW public.vw_questoes;

ALTER TABLE public.questoes
  ADD COLUMN IF NOT EXISTS ano smallint,
  ADD COLUMN IF NOT EXISTS fonte_url text;

ALTER TABLE public.vestibulares ALTER COLUMN ano DROP NOT NULL;

ALTER TABLE public.questoes
  ADD CONSTRAINT questoes_ano_check CHECK (ano IS NULL OR ano BETWEEN 1900 AND 2200),
  ADD CONSTRAINT questoes_fonte_url_check CHECK (fonte_url IS NULL OR fonte_url ~* '^https?://');

-- Mantém o ano de provas que já estavam corretamente identificadas; as 30
-- questões autorais não são apresentadas como questões reais de vestibular.
UPDATE public.questoes q
SET ano = CASE
  WHEN lower(v.nome) IN ('prática autoral', 'autoral / simulado english4u', 'simulado english4u') THEN NULL
  ELSE v.ano
END
FROM public.vestibulares v
WHERE v.idv = q.vestibular_id;

UPDATE public.vestibulares
SET nome = 'Autoral / Simulado English4U', ano = NULL
WHERE lower(nome) = 'prática autoral';

INSERT INTO public.vestibulares (nome, ano)
SELECT 'Autoral / Simulado English4U', NULL
WHERE NOT EXISTS (
  SELECT 1 FROM public.vestibulares WHERE lower(nome) = 'autoral / simulado english4u'
);

-- Une tema e tempo verbal em um tema só. Quando os dois campos eram distintos,
-- conserva ambos no novo rótulo, evitando perda de informação.
INSERT INTO public.topicos (t_nome)
SELECT DISTINCT CASE
  WHEN nullif(trim(q.tempo_verbal), '') IS NULL THEN t.t_nome
  WHEN lower(trim(q.tempo_verbal)) = lower(t.t_nome) THEN t.t_nome
  ELSE t.t_nome || ' — ' || trim(q.tempo_verbal)
END
FROM public.questoes q
JOIN public.topicos t ON t.idt = q.topico_id
ON CONFLICT (t_nome) DO NOTHING;

UPDATE public.questoes q
SET topico_id = merged.idt
FROM public.topicos old_topic
JOIN public.questoes source_q ON source_q.topico_id = old_topic.idt
JOIN public.topicos merged ON merged.t_nome = CASE
  WHEN nullif(trim(source_q.tempo_verbal), '') IS NULL THEN old_topic.t_nome
  WHEN lower(trim(source_q.tempo_verbal)) = lower(old_topic.t_nome) THEN old_topic.t_nome
  ELSE old_topic.t_nome || ' — ' || trim(source_q.tempo_verbal)
END
WHERE q.idq = source_q.idq;

-- Mantém uma opção por nome de vestibular. O ano passa a pertencer à questão.
WITH canonical AS (
  SELECT nome, min(idv) AS idv FROM public.vestibulares GROUP BY nome
)
UPDATE public.questoes q
SET vestibular_id = canonical.idv
FROM public.vestibulares old
JOIN canonical ON canonical.nome = old.nome
WHERE old.idv = q.vestibular_id;

WITH canonical AS (
  SELECT nome, min(idv) AS idv FROM public.vestibulares GROUP BY nome
)
DELETE FROM public.vestibulares old
USING canonical
WHERE old.nome = canonical.nome AND old.idv <> canonical.idv;

ALTER TABLE public.vestibulares
  DROP CONSTRAINT IF EXISTS vestibulares_nome_ano_unique,
  DROP COLUMN IF EXISTS ano;
CREATE UNIQUE INDEX IF NOT EXISTS vestibulares_nome_lower_unique
  ON public.vestibulares (lower(trim(nome)));

ALTER TABLE public.questoes DROP COLUMN IF EXISTS tempo_verbal;

CREATE INDEX IF NOT EXISTS questoes_ano_idx ON public.questoes (ano);

CREATE VIEW public.vw_questoes AS
SELECT
  q.idq, q.enunciado, q.alternativa_a, q.alternativa_b,
  q.alternativa_c, q.alternativa_d, q.resposta_correta,
  q.comentario, q.conteudo_complementar, q.vestibular_id,
  q.usuario_id, q.dificuldade_id, q.topico_id, q.imagem_url,
  q.ano, q.fonte_url, q.criado_em, q.atualizado_em,
  v.nome AS vestibular, t.t_nome AS topico,
  d.nivel AS dificuldade, u.nome AS usuario
FROM public.questoes q
LEFT JOIN public.vestibulares v ON v.idv = q.vestibular_id
LEFT JOIN public.topicos t ON t.idt = q.topico_id
LEFT JOIN public.dificuldade d ON d.idd = q.dificuldade_id
LEFT JOIN public.usuarios u ON u.idu = q.usuario_id;

GRANT SELECT ON TABLE public.vw_questoes TO service_role;
GRANT INSERT ON TABLE public.vestibulares, public.topicos TO service_role;

COMMIT;
