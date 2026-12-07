const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const supabase = require('../config/supabaseRest');
const requireAuth = require('../middleware/requireAuth');

const router = express.Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function createToken(user) {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET precisa ter pelo menos 32 caracteres.');
  }
  return jwt.sign(
    { id: user.idu, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '7d', issuer: 'english4u-api', audience: 'english4u-clients' },
  );
}

function publicUser(user) {
  return { id: user.idu, nome: user.nome, email: user.email };
}

async function register(req, res) {
  const nome = typeof req.body.nome === 'string' ? req.body.nome.trim() : '';
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const senha = typeof req.body.senha === 'string' ? req.body.senha : '';

  if (nome.length < 2 || nome.length > 120) {
    return res.status(400).json({ erro: 'Informe um nome com pelo menos 2 caracteres.' });
  }
  if (!emailPattern.test(email) || email.length > 254) {
    return res.status(400).json({ erro: 'Informe um e-mail válido.' });
  }
  if (senha.length < 8 || senha.length > 72) {
    return res.status(400).json({ erro: 'A senha precisa ter entre 8 e 72 caracteres.' });
  }
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    return res.status(503).json({ erro: 'A autenticação ainda não foi configurada no servidor.' });
  }

  try {
    const senhaHash = await bcrypt.hash(senha, 12);
    const rows = await supabase.insert('usuarios', { nome, email, senha: senhaHash }, 'idu,nome,email');
    const user = rows[0];

    return res.status(201).json({
      mensagem: 'Conta criada com sucesso.',
      token: createToken(user),
      usuario: publicUser(user),
    });
  } catch (error) {
    if (error.code === '23505' || error.status === 409) {
      return res.status(409).json({ erro: 'Este e-mail já está cadastrado.' });
    }
    console.error('Erro ao cadastrar usuário:', error.message);
    return res.status(500).json({ erro: 'Não foi possível criar a conta agora.' });
  }
}

router.post('/home', register); // Mantém compatibilidade com o formulário Web existente.
router.post('/cadastro', register);
router.post('/register', register);

router.post('/login', async (req, res) => {
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const senha = typeof req.body.senha === 'string' ? req.body.senha : '';

  if (!email || !senha) {
    return res.status(400).json({ erro: 'Informe e-mail e senha.' });
  }
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    return res.status(503).json({ erro: 'A autenticação ainda não foi configurada no servidor.' });
  }

  try {
    const rows = await supabase.select('usuarios', {
      select: 'idu,nome,email,senha', email: `ilike.${email}`, limit: 1,
    });
    const user = rows[0];
    const valid = user && await bcrypt.compare(senha, user.senha);

    if (!valid) {
      return res.status(401).json({ erro: 'E-mail ou senha incorretos.' });
    }

    return res.json({
      mensagem: 'Login realizado.',
      token: createToken(user),
      usuario: publicUser(user),
    });
  } catch (error) {
    console.error('Erro no login:', error.message);
    return res.status(500).json({ erro: 'Não foi possível entrar agora.' });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  try {
    const rows = await supabase.select('usuarios', {
      select: 'idu,nome,email', idu: `eq.${req.user.id}`, limit: 1,
    });
    if (!rows[0]) {
      return res.status(401).json({ erro: 'A conta desta sessão não está mais disponível.' });
    }
    return res.json({ usuario: publicUser(rows[0]) });
  } catch (error) {
    console.error('Erro ao carregar sessão:', error.message);
    return res.status(500).json({ erro: 'Não foi possível validar sua sessão.' });
  }
});

router.post('/logout', requireAuth, (_req, res) => {
  // JWT é stateless; clientes removem o token protegido do dispositivo.
  return res.json({ mensagem: 'Sessão encerrada neste dispositivo.' });
});

module.exports = router;
