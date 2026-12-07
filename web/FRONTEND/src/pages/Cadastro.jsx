import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/styles.css'; 
import { API_BASE_URL } from '../lib/api';

function Cadastro() {
  const navigate = useNavigate();

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [loading, setLoading] = useState(false);

  async function criarConta(event) {
    event.preventDefault();
    if (loading) return;
    setMensagem('');
    setLoading(true);

    try {
      const resposta = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome, email, senha }),
      });

      const dados = await resposta.json();

      if (resposta.ok) {
        if (!dados.token || !dados.usuario) {
          throw new Error('A conta foi criada, mas não foi possível iniciar a sessão. Entre com seu e-mail e senha.');
        }
        localStorage.setItem('jwtToken', dados.token);
        localStorage.setItem('usuario', JSON.stringify(dados.usuario));
        navigate('/home', { replace: true });
      } else {
        setMensagem(dados.erro || 'Erro ao cadastrar');
      }
    } catch (error) {
      setMensagem(error.message || 'Não foi possível criar a conta. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-container">
      <section className="login-panel">
        {/* Títulos movidos para dentro do painel escuro */}
        <h2>Criar Conta</h2>

        {mensagem && <div className="message" style={{ color: 'var(--brand-red)', marginBottom: '16px', fontSize: '14px', fontWeight: '600' }}>{mensagem}</div>}

        <form onSubmit={criarConta}>
          <div className="form-row">
            <label>Nome</label>
            <input
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              required
              placeholder="Seu nome completo"
            />
          </div>

          <div className="form-row">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="seu@email.com"
            />
          </div>

          <div className="form-row">
            <label>Senha</label>
            <input
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required
              placeholder="Mínimo de 8 caracteres"
              minLength={8}
              maxLength={72}
            />
          </div>

          <div className="button-row">
            <button type="submit" disabled={loading}>
              {loading ? 'Criando conta...' : 'Criar Conta'}
            </button>

            <button
              type="button"
              className="secondary"
              onClick={() => navigate('/')}
              disabled={loading}
            >
              Voltar
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default Cadastro;
