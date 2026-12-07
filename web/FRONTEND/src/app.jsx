import { Routes, Route, Navigate } from 'react-router-dom';

// Importando todas as páginas do seu sistema
import Login from './pages/Login.jsx'; 
import Home from './pages/Home.jsx';
import Cadastro from './pages/Cadastro.jsx'; 
import Questao from './pages/Questao.jsx';
import Sobre from './pages/Sobre.jsx'; // A página do grupo Men's Caves
import QuestaoForm from './pages/QuestaoForm.jsx';

function App() {
  return (
    <Routes>
      {/* Raiz do site mostra o Login */}
      <Route path="/" element={<Login />} />
      
      {/* Rota para a Home */}
      <Route path="/home" element={<Home />} />
      
      {/* Rota para o Cadastro */}
      <Route path="/cadastro" element={<Cadastro />} />

      {/* Rota para a tela de uma Questão específica */}
      <Route path="/questao/nova" element={<QuestaoForm />} />
      <Route path="/questao/:id/editar" element={<QuestaoForm />} />
      <Route path="/questao/:id" element={<Questao />} />

      {/* Rota para a página Sobre do Men's Caves */}
      <Route path="/sobre" element={<Sobre />} />

      {/* Volta ao login quando o endereço não corresponde a uma tela do app. */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
