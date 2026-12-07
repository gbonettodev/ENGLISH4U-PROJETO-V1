require('dotenv').config();

const baseUrl = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
const secretKey = (process.env.SUPABASE_SECRET_KEY || '').trim();

if (!baseUrl || !secretKey) {
  throw new Error('Configure SUPABASE_URL e SUPABASE_SECRET_KEY no ambiente privado da API.');
}

function buildUrl(table, params = {}) {
  const url = new URL(`${baseUrl}/rest/v1/${table}`);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) url.searchParams.set(key, String(value));
  }
  return url;
}

async function request(table, { method = 'GET', params, body, prefer } = {}) {
  const headers = {
    apikey: secretKey,
    Authorization: `Bearer ${secretKey}`,
    Accept: 'application/json',
  };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (prefer) headers.Prefer = prefer;

  const response = await fetch(buildUrl(table, params), {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(10_000),
  });

  const raw = await response.text();
  let data = null;
  if (raw) {
    try { data = JSON.parse(raw); } catch { data = null; }
  }

  if (!response.ok) {
    const error = new Error(data?.message || 'A solicitação ao Supabase não foi concluída.');
    error.status = response.status;
    error.code = data?.code;
    error.details = data?.details;
    throw error;
  }

  return data;
}

module.exports = {
  select: (table, params) => request(table, { params }),
  insert: (table, body, select = '*') => request(table, {
    method: 'POST', params: { select }, body, prefer: 'return=representation',
  }),
  update: (table, params, body, select = '*') => request(table, {
    method: 'PATCH', params: { ...params, select }, body, prefer: 'return=representation',
  }),
  remove: (table, params, select = '*') => request(table, {
    method: 'DELETE', params: { ...params, select }, prefer: 'return=representation',
  }),
  check: async () => {
    await request('dificuldade', { params: { select: 'idd', limit: 1 } });
  },
};
