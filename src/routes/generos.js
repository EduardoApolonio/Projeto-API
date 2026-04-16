const express = require('express');
const db      = require('../database/db');
const router  = express.Router();

// Lista todos os gêneros com contagem de filmes (JOIN)
router.get('/', (req, res) => {
  const generos = db.prepare(`
    SELECT g.*, COUNT(f.id) AS total_filmes
    FROM generos g
    LEFT JOIN filmes f ON f.genero_id = g.id
    GROUP BY g.id
    ORDER BY g.nome
  `).all();
  res.json(generos);
});

// Busca filmes de um gênero específico
router.get('/:id/filmes', (req, res) => {
  const genero = db.prepare('SELECT * FROM generos WHERE id = ?').get(req.params.id);
  if (!genero) return res.status(404).json({ erro: 'Gênero não encontrado' });

  const filmes = db.prepare(`
    SELECT * FROM filmes WHERE genero_id = ? ORDER BY nota DESC
  `).all(req.params.id);

  res.json({ genero, filmes });
});

module.exports = router;