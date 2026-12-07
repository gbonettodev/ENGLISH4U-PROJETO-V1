const express = require('express');
const questaoController = require('../controllers/questaoController');
const requireAuth = require('../middleware/requireAuth');

const router = express.Router();

// Todo acesso aos conteúdos exige uma sessão válida.
router.use(requireAuth);

router.get('/opcoes', questaoController.getOptions);
router.get('/questoes', questaoController.getAll);
router.get('/questoes/minhas', questaoController.getMine);
router.get('/questoes/id/:id', questaoController.getById);
router.get('/questoes/vestibular/:vestibular', questaoController.buscarPorVestibular);
router.get('/questoes/dificuldade/:dificuldade', questaoController.buscarPorDificuldade);
router.get('/questoes/topico/:topico', questaoController.buscarPorTopico);
router.get('/questoes/ano/:ano', questaoController.buscarPorAno);
router.post('/questoes', questaoController.createQuestao);
router.put('/questoes/id/:id', questaoController.updateQuestao);
router.delete('/questoes/id/:id', questaoController.deleteQuestao);
router.post('/questoes/verificar', questaoController.verificarResposta);

module.exports = router;
