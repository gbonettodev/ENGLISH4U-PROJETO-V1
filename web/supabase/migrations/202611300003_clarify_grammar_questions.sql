-- Remove ambiguidade temporal em exercícios de Present Perfect e Present Continuous.
-- Aplicar depois das migrations 202611300001 e 202611300002.
BEGIN;

UPDATE public.questoes AS q
SET enunciado = updates.enunciado,
    comentario = updates.comentario,
    conteudo_complementar = updates.conteudo_complementar,
    atualizado_em = now()
FROM (VALUES
  ('english4u-sql-legacy-015', 'Since 2010, many countries _____ significant progress in reducing carbon emissions.', '"Since 2010" indica um período iniciado no passado e relacionado ao presente.', 'Present Perfect é usado com since para indicar quando uma situação começou.'),
  ('english4u-sql-legacy-016', 'Since 2022, the company _____ new technologies that have improved communication worldwide.', '"Since 2022" conecta o início da ação ao presente.', 'Present Perfect é usado com since para indicar quando uma situação começou.'),
  ('english4u-sql-legacy-019', 'According to the survey, more students _____ digital textbooks in class right now.', 'A expressão "right now" indica uma ação em andamento neste momento.', 'Present Continuous é usado para ações que estão acontecendo agora.'),
  ('english4u-sql-legacy-020', 'At this moment, scientists _____ climate patterns more carefully as global temperatures rise.', '"At this moment" indica uma ação em andamento.', 'Present Continuous é usado para ações que estão acontecendo agora.'),
  ('english4u-sql-legacy-021', 'At present, more universities _____ hybrid learning models to improve student engagement.', 'A expressão "at present" indica uma tendência em curso.', 'Present Continuous pode descrever mudanças e tendências em andamento.'),
  ('english4u-sql-legacy-022', 'Many companies _____ remote work policies right now as workplace expectations evolve.', 'A expressão "right now" indica uma mudança em andamento.', 'Present Continuous é usado para ações e mudanças que estão acontecendo agora.'),
  ('english4u-sql-legacy-023', 'Researchers _____ new methods right now to reduce plastic waste in urban areas.', 'A expressão "right now" indica um processo em andamento.', 'Present Continuous é usado para ações que estão acontecendo agora.'),
  ('english4u-sql-legacy-024', 'At this moment, several countries _____ strategies to improve renewable energy production.', '"At this moment" indica que as estratégias estão sendo elaboradas agora.', 'Present Continuous é usado para processos em andamento.')
) AS updates(codigo_importacao, enunciado, comentario, conteudo_complementar)
WHERE q.codigo_importacao = updates.codigo_importacao;

COMMIT;
