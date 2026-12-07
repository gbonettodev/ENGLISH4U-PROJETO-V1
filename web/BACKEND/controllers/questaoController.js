const supabase = require('../config/supabaseRest');

const editableColumns = new Set([
  'enunciado', 'alternativa_a', 'alternativa_b', 'alternativa_c', 'alternativa_d',
  'resposta_correta', 'comentario', 'conteudo_complementar', 'vestibular_id',
  'dificuldade_id', 'topico_id', 'imagem_url', 'ano', 'fonte_url',
]);

const AUTHORIAL_LABELS = new Set([
  'autoral / simulado english4u', 'simulado english4u', 'autoral',
]);

function sendDatabaseError(res, error, action) {
  if (error.status === 400) return res.status(400).json({ erro: error.message });
  console.error(`${action}:`, error.message);
  if (['23503', '23514', '22001'].includes(error.code)) {
    return res.status(400).json({ erro: 'Confira os campos e as opções selecionadas.' });
  }
  if (error.name === 'TimeoutError' || error.name === 'AbortError') {
    return res.status(503).json({ erro: 'O banco demorou para responder. Tente novamente.' });
  }
  return res.status(500).json({ erro: 'Não foi possível concluir a operação agora.' });
}

function normalizeAnswer(value) {
  return typeof value === 'string' ? value.trim().toUpperCase() : '';
}

function validateQuestion(body, partial = false) {
  const errors = [];
  if (!partial || body.enunciado !== undefined) {
    if (typeof body.enunciado !== 'string' || body.enunciado.trim().length < 10) {
      errors.push('Enunciado: mínimo de 10 caracteres.');
    }
  }
  for (const letter of ['a', 'b', 'c', 'd']) {
    const key = `alternativa_${letter}`;
    if ((!partial || body[key] !== undefined) &&
      (typeof body[key] !== 'string' || body[key].trim().length === 0)) {
      errors.push(`Preencha a alternativa ${letter.toUpperCase()}.`);
    }
  }
  if ((!partial || body.resposta_correta !== undefined) &&
    !['A', 'B', 'C', 'D'].includes(normalizeAnswer(body.resposta_correta))) {
    errors.push('Escolha a resposta correta entre A, B, C ou D.');
  }
  const vestibularProvided = body.vestibular_id !== undefined || body.vestibular_nome !== undefined;
  const temaProvided = body.topico_id !== undefined || body.topico_nome !== undefined;
  if (!partial || vestibularProvided) {
    const idValid = Number.isSafeInteger(Number(body.vestibular_id)) && Number(body.vestibular_id) > 0;
    const nameValid = typeof body.vestibular_nome === 'string' && body.vestibular_nome.trim().length >= 2;
    if (!idValid && !nameValid) errors.push('Selecione um vestibular ou informe o nome em “Outro”.');
  }
  if (!partial || body.dificuldade_id !== undefined) {
    if (!Number.isSafeInteger(Number(body.dificuldade_id)) || Number(body.dificuldade_id) <= 0) {
      errors.push('Selecione uma dificuldade válida.');
    }
  }
  if (!partial || temaProvided) {
    const idValid = Number.isSafeInteger(Number(body.topico_id)) && Number(body.topico_id) > 0;
    const nameValid = typeof body.topico_nome === 'string' && body.topico_nome.trim().length >= 2;
    if (!idValid && !nameValid) errors.push('Selecione um tema ou informe um tema em “Outro”.');
  }
  if (body.ano !== undefined && body.ano !== null && body.ano !== '') {
    const year = Number(body.ano);
    if (!Number.isInteger(year) || year < 1900 || year > 2200) errors.push('Informe um ano válido com quatro dígitos.');
  }
  if ((!partial || body.fonte_url !== undefined) && body.fonte_url) {
    try {
      const url = new URL(body.fonte_url);
      if (!['http:', 'https:'].includes(url.protocol)) throw new Error('invalid protocol');
    } catch {
      errors.push('Informe um link http ou https válido para a fonte.');
    }
  }
  return errors;
}

function isAuthorial(name) {
  return AUTHORIAL_LABELS.has(String(name || '').trim().toLocaleLowerCase('pt-BR'));
}

async function resolveCatalogId(table, idField, nameField, body, nameColumn, idColumn, label) {
  const id = Number(body[idField]);
  if (Number.isSafeInteger(id) && id > 0) return id;
  const name = typeof body[nameField] === 'string' ? body[nameField].trim() : '';
  if (name.length < 2 || name.length > 180) {
    const invalid = new Error(`Informe um nome válido para ${label}.`);
    invalid.status = 400;
    throw invalid;
  }
  const filter = table === 'vestibulares'
    ? `ilike.${name.replace(/[\\%_]/g, '\\$&')}`
    : `ilike.${name.replace(/[\\%_]/g, '\\$&')}`;
  const existing = await supabase.select(table, {
    select: `${idColumn},${nameColumn}`,
    [nameColumn]: filter,
    limit: 1,
  });
  if (existing[0]) return existing[0][idColumn];
  try {
    const inserted = await supabase.insert(table, { [nameColumn]: name });
    return inserted[0][idColumn];
  } catch (error) {
    if (error.code !== '23505') throw error;
    const raced = await supabase.select(table, {
      select: idColumn, [nameColumn]: filter, limit: 1,
    });
    if (raced[0]) return raced[0][idColumn];
    throw error;
  }
}

exports.getOptions = async (_req, res) => {
  try {
    const [vestibulares, dificuldades, topicos, yearRows] = await Promise.all([
      supabase.select('vestibulares', { select: 'idv,nome', order: 'nome.asc' }),
      supabase.select('dificuldade', { select: 'idd,nivel', order: 'idd.asc' }),
      supabase.select('topicos', { select: 'idt,t_nome', order: 't_nome.asc' }),
      supabase.select('vw_questoes', { select: 'ano', ano: 'not.is.null', order: 'ano.desc', limit: 1000 }),
    ]);
    const anos = [...new Set(yearRows.map((row) => row.ano).filter(Number.isInteger))].sort((a, b) => b - a);
    return res.json({ vestibulares, dificuldades, topicos, anos });
  } catch (error) {
    return sendDatabaseError(res, error, 'Erro ao carregar opções');
  }
};

exports.getAll = async (req, res) => {
  const params = {
    select: '*',
    order: 'idq.desc',
    limit: Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 100, 1), 100),
    offset: Math.max(Number.parseInt(req.query.offset, 10) || 0, 0),
  };
  if (req.query.vestibular) params.vestibular = `eq.${req.query.vestibular}`;
  if (req.query.dificuldade) params.dificuldade = `eq.${req.query.dificuldade}`;
  if (req.query.ano) params.ano = `eq.${Number(req.query.ano)}`;
  if (req.query.topico) params.topico = `eq.${req.query.topico}`;
  if (req.query.search) {
    const term = String(req.query.search).replace(/[\r\n,()*%]/g, ' ').trim();
    if (term) params.or = `(enunciado.ilike.*${term}*,topico.ilike.*${term}*)`;
  }
  try {
    return res.json(await supabase.select('vw_questoes', params));
  } catch (error) {
    return sendDatabaseError(res, error, 'Erro ao listar questões');
  }
};

exports.getMine = async (req, res) => {
  try {
    return res.json(await supabase.select('vw_questoes', {
      select: '*', usuario_id: `eq.${req.user.id}`, order: 'idq.desc',
    }));
  } catch (error) {
    return sendDatabaseError(res, error, 'Erro ao listar questões do usuário');
  }
};

exports.getById = async (req, res) => {
  try {
    const rows = await supabase.select('vw_questoes', {
      select: '*', idq: `eq.${req.params.id}`, limit: 1,
    });
    if (!rows[0]) return res.status(404).json({ erro: 'Questão não encontrada.' });
    return res.json(rows[0]);
  } catch (error) {
    return sendDatabaseError(res, error, 'Erro ao buscar questão');
  }
};

exports.createQuestao = async (req, res) => {
  const errors = validateQuestion(req.body);
  if (errors.length) return res.status(400).json({ erro: errors[0], detalhes: errors });
  const data = {
    enunciado: req.body.enunciado.trim(),
    alternativa_a: req.body.alternativa_a.trim(),
    alternativa_b: req.body.alternativa_b.trim(),
    alternativa_c: req.body.alternativa_c.trim(),
    alternativa_d: req.body.alternativa_d.trim(),
    resposta_correta: normalizeAnswer(req.body.resposta_correta),
    comentario: typeof req.body.comentario === 'string' ? req.body.comentario.trim() || null : null,
    conteudo_complementar: typeof req.body.conteudo_complementar === 'string' ? req.body.conteudo_complementar.trim() || null : null,
    vestibular_id: Number(req.body.vestibular_id),
    usuario_id: req.user.id,
    dificuldade_id: Number(req.body.dificuldade_id),
    topico_id: Number(req.body.topico_id),
    imagem_url: typeof req.body.imagem_url === 'string' ? req.body.imagem_url.trim() || null : null,
    ano: req.body.ano === '' || req.body.ano === undefined || req.body.ano === null ? null : Number(req.body.ano),
    fonte_url: typeof req.body.fonte_url === 'string' ? req.body.fonte_url.trim() || null : null,
  };
  try {
    data.vestibular_id = await resolveCatalogId('vestibulares', 'vestibular_id', 'vestibular_nome', req.body, 'nome', 'idv', 'vestibular');
    data.topico_id = await resolveCatalogId('topicos', 'topico_id', 'topico_nome', req.body, 't_nome', 'idt', 'tema');
    const selectedExam = await supabase.select('vestibulares', { select: 'nome', idv: `eq.${data.vestibular_id}`, limit: 1 });
    if (!selectedExam[0]) return res.status(400).json({ erro: 'Vestibular selecionado não existe.' });
    if (isAuthorial(selectedExam[0].nome)) {
      data.ano = null;
      data.fonte_url = null;
    } else if (!data.fonte_url) {
      return res.status(400).json({ erro: 'Inclua o link da prova para confirmar o vestibular selecionado.' });
    }
    const rows = await supabase.insert('questoes', data);
    return res.status(201).json(rows[0]);
  } catch (error) {
    return sendDatabaseError(res, error, 'Erro ao criar questão');
  }
};

exports.updateQuestao = async (req, res) => {
  const body = { ...req.body };
  const fields = Object.keys(body).filter((field) => editableColumns.has(field));
  if (body.vestibular_nome !== undefined) fields.push('vestibular_id');
  if (body.topico_nome !== undefined) fields.push('topico_id');
  if (!fields.length) return res.status(400).json({ erro: 'Envie ao menos um campo válido para atualizar.' });
  const errors = validateQuestion(body, true);
  if (errors.length) return res.status(400).json({ erro: errors[0], detalhes: errors });
  const data = Object.fromEntries([...new Set(fields)].map((field) => {
    let value = body[field];
    if (field === 'resposta_correta') value = normalizeAnswer(value);
    else if (field === 'ano') value = value === '' || value === null ? null : Number(value);
    else if (field === 'fonte_url') value = typeof value === 'string' ? value.trim() || null : null;
    else if (typeof value === 'string') value = value.trim() || null;
    else if (['vestibular_id', 'dificuldade_id', 'topico_id'].includes(field)) value = Number(value);
    return [field, value];
  }));
  try {
    if (body.vestibular_id !== undefined || body.vestibular_nome !== undefined) {
      data.vestibular_id = await resolveCatalogId('vestibulares', 'vestibular_id', 'vestibular_nome', body, 'nome', 'idv', 'vestibular');
      const selectedExam = await supabase.select('vestibulares', { select: 'nome', idv: `eq.${data.vestibular_id}`, limit: 1 });
      if (!selectedExam[0]) return res.status(400).json({ erro: 'Vestibular selecionado não existe.' });
      if (isAuthorial(selectedExam[0].nome)) {
        data.ano = null;
        data.fonte_url = null;
      } else if (!body.fonte_url) {
        return res.status(400).json({ erro: 'Inclua o link da prova para confirmar o vestibular selecionado.' });
      }
    }
    if (body.topico_id !== undefined || body.topico_nome !== undefined) {
      data.topico_id = await resolveCatalogId('topicos', 'topico_id', 'topico_nome', body, 't_nome', 'idt', 'tema');
    }
    const rows = await supabase.update('questoes', {
      idq: `eq.${req.params.id}`, usuario_id: `eq.${req.user.id}`,
    }, data);
    if (rows[0]) return res.json(rows[0]);
    const exists = await supabase.select('questoes', {
      select: 'idq', idq: `eq.${req.params.id}`, limit: 1,
    });
    if (!exists.length) return res.status(404).json({ erro: 'Questão não encontrada.' });
    return res.status(403).json({ erro: 'Você só pode editar questões criadas pela sua conta.' });
  } catch (error) {
    return sendDatabaseError(res, error, 'Erro ao atualizar questão');
  }
};

exports.deleteQuestao = async (req, res) => {
  try {
    const rows = await supabase.remove('questoes', {
      idq: `eq.${req.params.id}`, usuario_id: `eq.${req.user.id}`,
    });
    if (rows[0]) return res.json({ mensagem: 'Questão removida.', questao: rows[0] });
    const exists = await supabase.select('questoes', {
      select: 'idq', idq: `eq.${req.params.id}`, limit: 1,
    });
    if (!exists.length) return res.status(404).json({ erro: 'Questão não encontrada.' });
    return res.status(403).json({ erro: 'Você só pode remover questões criadas pela sua conta.' });
  } catch (error) {
    return sendDatabaseError(res, error, 'Erro ao remover questão');
  }
};

async function getByViewColumn(req, res, column, param) {
  try {
    return res.json(await supabase.select('vw_questoes', {
      select: '*', [column]: `eq.${req.params[param]}`, order: 'idq.desc',
    }));
  } catch (error) {
    return sendDatabaseError(res, error, 'Erro ao filtrar questões');
  }
}

exports.buscarPorVestibular = (req, res) => getByViewColumn(req, res, 'vestibular', 'vestibular');
exports.buscarPorDificuldade = (req, res) => getByViewColumn(req, res, 'dificuldade', 'dificuldade');
exports.buscarPorTopico = (req, res) => getByViewColumn(req, res, 'topico', 'topico');
exports.buscarPorAno = async (req, res) => {
  try {
    return res.json(await supabase.select('vw_questoes', {
      select: '*', ano: `eq.${req.params.ano}`, order: 'idq.desc',
    }));
  } catch (error) {
    return sendDatabaseError(res, error, 'Erro ao filtrar por ano');
  }
};

exports.verificarResposta = async (req, res) => {
  const idq = Number(req.body.idq);
  const answer = normalizeAnswer(req.body.respostaUsuario);
  if (!Number.isSafeInteger(idq) || idq <= 0 || !['A', 'B', 'C', 'D'].includes(answer)) {
    return res.status(400).json({ erro: 'Informe uma questão e uma alternativa entre A e D.' });
  }
  try {
    const rows = await supabase.select('questoes', {
      select: 'resposta_correta,comentario,conteudo_complementar', idq: `eq.${idq}`, limit: 1,
    });
    if (!rows[0]) return res.status(404).json({ erro: 'Questão não encontrada.' });
    return res.json({
      correta: normalizeAnswer(rows[0].resposta_correta) === answer,
      comentario: rows[0].comentario,
      conteudo_complementar: rows[0].conteudo_complementar,
    });
  } catch (error) {
    return sendDatabaseError(res, error, 'Erro ao verificar resposta');
  }
};
