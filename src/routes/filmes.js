const express    = require('express');
const { body, query, param, validationResult } = require('express-validator');
const db         = require('../database/db');
const autenticar = require('../middleware/auth');
const router     = express.Router();

/* ──────────────────────────────────────────────
   GET /filmes — Lista com filtros, ordenação e paginação
   Exemplos:
   /filmes?pagina=1&limite=5
   /filmes?genero_id=5&ordenar=nota&ordem=desc
   /filmes?busca=nolan
────────────────────────────────────────────── */
router.get('/', (req, res) => {
  const {
    pagina  = 1,
    limite  = 10,
    ordenar = 'id',
    ordem   = 'asc',
    genero_id,
    busca,
    ano_min,
    ano_max,
    nota_min,
  } = req.query;

  // Colunas permitidas para ordenação (evita SQL Injection)
  const colunasPermitidas = ['id', 'titulo', 'ano', 'nota', 'diretor'];
  const col   = colunasPermitidas.includes(ordenar) ? ordenar : 'id';
  const dir   = ordem.toLowerCase() === 'desc' ? 'DESC' : 'ASC';
  const offset = (parseInt(pagina) - 1) * parseInt(limite);

  let where  = 'WHERE 1=1';
  const params = [];

  if (genero_id) { where += ' AND f.genero_id = ?';       params.push(genero_id); }
  if (busca)    { where += ' AND (f.titulo LIKE ? OR f.diretor LIKE ?)'; params.push(`%${busca}%`, `%${busca}%`); }
  if (ano_min)  { where += ' AND f.ano >= ?';             params.push(ano_min); }
  if (ano_max)  { where += ' AND f.ano <= ?';             params.push(ano_max); }
  if (nota_min) { where += ' AND f.nota >= ?';            params.push(nota_min); }

  // JOIN com gêneros para trazer o nome do gênero junto
  const sql = `
    SELECT f.*, g.nome AS genero_nome
    FROM filmes f
    JOIN generos g ON f.genero_id = g.id
    ${where}
    ORDER BY f.${col} ${dir}
    LIMIT ? OFFSET ?
  `;

  const sqlTotal = `SELECT COUNT(*) AS total FROM filmes f ${where}`;

  const filmes = db.prepare(sql).all(...params, parseInt(limite), offset);
  const total  = db.prepare(sqlTotal).get(...params).total;

  res.json({
    dados:       filmes,
    paginacao: {
      total,
      pagina:      parseInt(pagina),
      limite:      parseInt(limite),
      totalPaginas: Math.ceil(total / parseInt(limite)),
    },
  });
});

/* GET /filmes/:id — Busca um filme específico */
router.get('/:id', (req, res) => {
  const filme = db.prepare(`
    SELECT f.*, g.nome AS genero_nome
    FROM filmes f JOIN generos g ON f.genero_id = g.id
    WHERE f.id = ?
  `).get(req.params.id);

  if (!filme) return res.status(404).json({ erro: 'Filme não encontrado' });
  res.json(filme);
});

/* POST /filmes — Cria novo filme (requer autenticação) */
router.post('/', autenticar,
  body('titulo').notEmpty().withMessage('Título é obrigatório'),
  body('diretor').notEmpty().withMessage('Diretor é obrigatório'),
  body('ano').isInt({ min: 1888, max: new Date().getFullYear() + 1 }).withMessage('Ano inválido'),
  body('nota').isFloat({ min: 0, max: 10 }).withMessage('Nota deve ser entre 0 e 10'),
  body('genero_id').isInt().withMessage('Gênero inválido'),
  (req, res) => {
    const erros = validationResult(req);
    if (!erros.isEmpty()) return res.status(400).json({ erros: erros.array() });

    const { titulo, diretor, ano, nota, genero_id } = req.body;

    const genero = db.prepare('SELECT id FROM generos WHERE id = ?').get(genero_id);
    if (!genero) return res.status(400).json({ erro: 'Gênero não existe' });

    const result = db.prepare(`
      INSERT INTO filmes (titulo, diretor, ano, nota, genero_id) VALUES (?, ?, ?, ?, ?)
    `).run(titulo, diretor, ano, nota, genero_id);

    res.status(201).json({ mensagem: 'Filme criado!', id: result.lastInsertRowid });
  }
);

/* PUT /filmes/:id — Atualiza um filme (requer autenticação) */
router.put('/:id', autenticar,
  body('titulo').optional().notEmpty(),
  body('diretor').optional().notEmpty(),
  body('ano').optional().isInt({ min: 1888, max: 2030 }),
  body('nota').optional().isFloat({ min: 0, max: 10 }),
  (req, res) => {
    const erros = validationResult(req);
    if (!erros.isEmpty()) return res.status(400).json({ erros: erros.array() });

    const filme = db.prepare('SELECT * FROM filmes WHERE id = ?').get(req.params.id);
    if (!filme) return res.status(404).json({ erro: 'Filme não encontrado' });

    const { titulo, diretor, ano, nota, genero_id } = req.body;
    const atualizado = {
      titulo:    titulo    ?? filme.titulo,
      diretor:   diretor   ?? filme.diretor,
      ano:       ano       ?? filme.ano,
      nota:      nota      ?? filme.nota,
      genero_id: genero_id ?? filme.genero_id,
    };

    db.prepare(`
      UPDATE filmes SET titulo=?, diretor=?, ano=?, nota=?, genero_id=? WHERE id=?
    `).run(atualizado.titulo, atualizado.diretor, atualizado.ano, atualizado.nota, atualizado.genero_id, req.params.id);

    res.json({ mensagem: 'Filme atualizado!' });
  }
);

/* DELETE /filmes/:id — Remove um filme (requer autenticação) */
router.delete('/:id', autenticar, (req, res) => {
  const filme = db.prepare('SELECT id FROM filmes WHERE id = ?').get(req.params.id);
  if (!filme) return res.status(404).json({ erro: 'Filme não encontrado' });

  db.prepare('DELETE FROM filmes WHERE id = ?').run(req.params.id);
  res.json({ mensagem: 'Filme removido!' });
});

module.exports = router;