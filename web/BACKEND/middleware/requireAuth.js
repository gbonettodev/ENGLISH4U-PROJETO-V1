const jwt = require('jsonwebtoken');

function requireAuth(req, res, next) {
  const authorization = req.headers.authorization || '';
  const [scheme, token] = authorization.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ erro: 'Entre na sua conta para continuar.' });
  }

  if (!process.env.JWT_SECRET) {
    return res.status(503).json({ erro: 'A autenticação ainda não foi configurada no servidor.' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const id = Number(payload.id);
    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(401).json({ erro: 'Sessão inválida. Entre novamente.' });
    }
    req.user = { id, email: payload.email };
    return next();
  } catch {
    return res.status(401).json({ erro: 'Sua sessão expirou. Entre novamente.' });
  }
}

module.exports = requireAuth;
