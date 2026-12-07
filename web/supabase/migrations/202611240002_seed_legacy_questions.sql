-- English4U: importação do lote final de 30 questões do SQL legado api_ingles.sql.
-- Não importa usuários ou hashes/senhas antigos. Questões importadas ficam sem autor individual.
-- Mapeia IDs legados por referência natural para manter o script resiliente a IDs novos.

BEGIN;

WITH questoes_legadas (
  enunciado, alternativa_a, alternativa_b, alternativa_c, alternativa_d,
  resposta_correta, comentario, conteudo_complementar,
  vestibular_legado_id, dificuldade_legada_id, topico_legado_id,
  imagem_url, codigo_importacao
) AS (
  VALUES
  ('According to the text, many teenagers use social media because it _____ them stay connected with friends.', 'helps', 'helped', 'has helped', 'is helping', 'A', 'O verbo está descrevendo um fato geral e habitual.', 'O Simple Present é utilizado para hábitos, rotinas e verdades gerais.', 8, 1, 1, NULL, 'english4u-sql-legacy-001'),
  ('The article states that technology _____ an important role in modern education.', 'played', 'plays', 'has played', 'is playing', 'B', 'A frase expressa uma verdade geral.', 'Simple Present é usado para fatos permanentes.', 1, 1, 1, NULL, 'english4u-sql-legacy-002'),
  ('Many students _____ online resources to prepare for university entrance exams.', 'use', 'used', 'have used', 'are using', 'A', 'Ação habitual realizada pelos estudantes.', 'Simple Present descreve hábitos e rotinas.', 12, 1, 1, NULL, 'english4u-sql-legacy-003'),
  ('The report indicates that climate change _____ ecosystems around the world.', 'affects', 'affected', 'has affected', 'is affecting', 'A', 'O texto apresenta um fato científico.', 'Simple Present é comum em textos acadêmicos e científicos.', 8, 2, 1, NULL, 'english4u-sql-legacy-004'),
  ('According to the survey, most young adults _____ reading news through mobile devices.', 'prefer', 'preferred', 'have preferred', 'are preferring', 'A', 'A pesquisa apresenta um comportamento frequente.', 'Simple Present pode indicar preferência.', 1, 2, 1, NULL, 'english4u-sql-legacy-005'),
  ('The school project _____ students to participate in community activities.', 'encourages', 'encouraged', 'has encouraged', 'is encouraging', 'A', 'O projeto tem essa característica permanentemente.', 'Simple Present para características e funções.', 12, 2, 1, NULL, 'english4u-sql-legacy-006'),
  ('Researchers _____ the experiment in 2024 to evaluate renewable energy solutions.', 'conduct', 'conducted', 'have conducted', 'are conducting', 'B', 'A expressão "in 2024" indica uma ação concluída no passado.', 'Simple Past descreve ações terminadas em um momento específico.', 8, 1, 2, NULL, 'english4u-sql-legacy-007'),
  ('The scientist _____ a new method that improved water purification systems.', 'develops', 'developed', 'has developed', 'is developing', 'B', 'A descoberta ocorreu em um momento definido.', 'Simple Past indica ação concluída.', 1, 2, 2, NULL, 'english4u-sql-legacy-008'),
  ('The article mentions that thousands of volunteers _____ the campaign last year.', 'join', 'joined', 'have joined', 'are joining', 'B', 'A expressão "last year" exige Simple Past.', 'Marcadores de tempo passados costumam acompanhar Simple Past.', 12, 2, 2, NULL, 'english4u-sql-legacy-009'),
  ('During the research project, students _____ data from different regions of the country.', 'collect', 'collected', 'have collected', 'are collecting', 'B', 'A atividade foi concluída durante o projeto.', 'Simple Past descreve eventos concluídos.', 8, 3, 2, NULL, 'english4u-sql-legacy-010'),
  ('Last month, researchers _____ evidence that supported the new environmental policy.', 'find', 'found', 'have found', 'are finding', 'B', '"Last month" indica uma ação concluída no passado.', 'Simple Past é usado para eventos finalizados.', 1, 2, 2, NULL, 'english4u-sql-legacy-011'),
  ('The documentary showed how communities _____ after the natural disaster.', 'recover', 'recovered', 'have recovered', 'are recovering', 'B', 'A recuperação ocorreu em um período passado definido.', 'Simple Past descreve acontecimentos concluídos.', 12, 2, 2, NULL, 'english4u-sql-legacy-012'),
  ('Scientists _____ important discoveries about ocean pollution over the last decade.', 'make', 'made', 'have made', 'are making', 'C', '"Over the last decade" conecta passado e presente.', 'Present Perfect relaciona experiências passadas ao presente.', 8, 2, 3, NULL, 'english4u-sql-legacy-013'),
  ('Researchers _____ several studies on renewable energy since 2020.', 'conduct', 'conducted', 'have conducted', 'are conducting', 'C', '"Since 2020" é um marcador típico do Present Perfect.', 'Usamos Present Perfect com SINCE e FOR.', 1, 2, 3, NULL, 'english4u-sql-legacy-014'),
  ('Since 2010, many countries _____ significant progress in reducing carbon emissions.', 'made', 'make', 'have made', 'are making', 'C', '"Since 2010" indica um período iniciado no passado e relacionado ao presente.', 'Present Perfect é usado com since para indicar quando uma situação começou.', 12, 2, 3, NULL, 'english4u-sql-legacy-015'),
  ('Since 2022, the company _____ new technologies that have improved communication worldwide.', 'has developed', 'developed', 'develops', 'is developing', 'A', '"Since 2022" conecta o início da ação ao presente.', 'Present Perfect é usado com since para indicar quando uma situação começou.', 8, 3, 3, NULL, 'english4u-sql-legacy-016'),
  ('Students _____ online learning platforms more frequently in recent years.', 'use', 'used', 'have used', 'are using', 'C', '"In recent years" normalmente pede Present Perfect.', 'Expressões de tempo não concluídas costumam exigir Present Perfect.', 1, 3, 3, NULL, 'english4u-sql-legacy-017'),
  ('Healthcare professionals _____ remarkable advances in medical treatment lately.', 'make', 'made', 'have made', 'are making', 'C', '"Lately" é frequentemente usado com Present Perfect.', 'Present Perfect enfatiza acontecimentos recentes.', 12, 3, 3, NULL, 'english4u-sql-legacy-018'),
  ('According to the survey, more students _____ digital textbooks in class right now.', 'use', 'used', 'have used', 'are using', 'D', 'A expressão "right now" indica uma ação em andamento neste momento.', 'Present Continuous é usado para ações que estão acontecendo agora.', 8, 1, 4, NULL, 'english4u-sql-legacy-019'),
  ('At this moment, scientists _____ climate patterns more carefully as global temperatures rise.', 'study', 'studied', 'have studied', 'are studying', 'D', '"At this moment" indica uma ação em andamento.', 'Present Continuous é usado para ações que estão acontecendo agora.', 1, 2, 4, NULL, 'english4u-sql-legacy-020'),
  ('At present, more universities _____ hybrid learning models to improve student engagement.', 'adopt', 'adopted', 'have adopted', 'are adopting', 'D', 'A expressão "at present" indica uma tendência em curso.', 'Present Continuous pode descrever mudanças e tendências em andamento.', 12, 2, 4, NULL, 'english4u-sql-legacy-021'),
  ('Many companies _____ remote work policies right now as workplace expectations evolve.', 'adopt', 'adopted', 'have adopted', 'are adopting', 'D', 'A expressão "right now" indica uma mudança em andamento.', 'Present Continuous é usado para ações e mudanças que estão acontecendo agora.', 8, 2, 4, NULL, 'english4u-sql-legacy-022'),
  ('Researchers _____ new methods right now to reduce plastic waste in urban areas.', 'develop', 'developed', 'have developed', 'are developing', 'D', 'A expressão "right now" indica um processo em andamento.', 'Present Continuous é usado para ações que estão acontecendo agora.', 1, 3, 4, NULL, 'english4u-sql-legacy-023'),
  ('At this moment, several countries _____ strategies to improve renewable energy production.', 'create', 'created', 'have created', 'are creating', 'D', '"At this moment" indica que as estratégias estão sendo elaboradas agora.', 'Present Continuous é usado para processos em andamento.', 12, 3, 4, NULL, 'english4u-sql-legacy-024'),
  ('To improve your writing skills, you _____ read a variety of texts regularly.', 'should', 'could', 'might', 'would', 'A', '"Should" expressa recomendação.', 'Modal verbs podem indicar conselho ou sugestão.', 8, 1, 5, NULL, 'english4u-sql-legacy-025'),
  ('Students _____ submit their applications before the deadline.', 'must', 'could', 'might', 'would', 'A', '"Must" indica obrigação.', 'Modal verbs são usados para expressar obrigação e necessidade.', 1, 1, 5, NULL, 'english4u-sql-legacy-026'),
  ('Visitors _____ leave their personal belongings unattended inside the museum.', 'should', 'must not', 'can', 'may', 'B', '"Must not" expressa proibição.', 'Modal verbs podem indicar regras e restrições.', 12, 2, 5, NULL, 'english4u-sql-legacy-027'),
  ('_____ your devices before entering the examination room.', 'Turning off', 'Turn off', 'To turn off', 'Turns off', 'B', 'A frase utiliza o Imperative para dar uma instrução direta.', 'O Imperative é usado para ordens, instruções e comandos.', 8, 2, 5, NULL, 'english4u-sql-legacy-028'),
  ('_____ the instructions carefully before starting the experiment.', 'Reading', 'Reads', 'Read', 'To read', 'C', 'A forma base do verbo caracteriza o Imperative.', 'O Imperative fornece orientações diretas.', 1, 2, 5, NULL, 'english4u-sql-legacy-029'),
  ('Drivers _____ wear seat belts while operating a vehicle.', 'may', 'can', 'must', 'would', 'C', '"Must" demonstra obrigação legal.', 'Modal verbs são frequentemente usados para regras e leis.', 12, 3, 5, NULL, 'english4u-sql-legacy-030')
),
vestibulares_legados (id_legado, nome, ano) AS (
  VALUES
    (1, 'Prática autoral', 2026),
    (8, 'Prática autoral', 2026),
    (12, 'Prática autoral', 2026)
),
dificuldades_legadas (id_legado, nivel) AS (
  VALUES (1, 'Fácil'), (2, 'Médio'), (3, 'Difícil')
),
topicos_legados (id_legado, t_nome) AS (
  VALUES
    (1, 'Simple Present'),
    (2, 'Simple Past'),
    (3, 'Present Perfect'),
    (4, 'Present Continuous'),
    (5, 'Modal Verbs / Imperative')
)
INSERT INTO public.questoes (
  enunciado, alternativa_a, alternativa_b, alternativa_c, alternativa_d,
  resposta_correta, comentario, conteudo_complementar,
  vestibular_id, usuario_id, dificuldade_id, topico_id,
  imagem_url, tempo_verbal, codigo_importacao
)
SELECT
  q.enunciado, q.alternativa_a, q.alternativa_b, q.alternativa_c, q.alternativa_d,
  q.resposta_correta, q.comentario, q.conteudo_complementar,
  v.idv, NULL, d.idd, t.idt,
  q.imagem_url, t.t_nome, q.codigo_importacao
FROM questoes_legadas q
JOIN vestibulares_legados vl ON vl.id_legado = q.vestibular_legado_id
JOIN public.vestibulares v ON v.nome = vl.nome AND v.ano = vl.ano
JOIN dificuldades_legadas dl ON dl.id_legado = q.dificuldade_legada_id
JOIN public.dificuldade d ON d.nivel = dl.nivel
JOIN topicos_legados tl ON tl.id_legado = q.topico_legado_id
JOIN public.topicos t ON t.t_nome = tl.t_nome
ON CONFLICT (codigo_importacao) DO NOTHING;

COMMIT;
