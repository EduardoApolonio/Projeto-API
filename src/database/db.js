const Database = require('better-sqlite3');
const path = require('path');

// Cria (ou abre) o arquivo de banco de dados na raiz do projeto
const db = new Database(path.join(__dirname, '../../filmes.db'));

// Cria a tabela de gêneros
db.exec(`
  CREATE TABLE IF NOT EXISTS generos (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    nome      TEXT    NOT NULL UNIQUE,
    criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Cria a tabela de filmes
db.exec(`
  CREATE TABLE IF NOT EXISTS filmes (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo      TEXT    NOT NULL,
    diretor     TEXT    NOT NULL,
    ano         INTEGER NOT NULL,
    nota        REAL    NOT NULL CHECK(nota >= 0 AND nota <= 10),
    genero_id   INTEGER NOT NULL,
    criado_em   DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (genero_id) REFERENCES generos(id)
  )
`);

// Cria a tabela de usuários (para JWT)
db.exec(`
  CREATE TABLE IF NOT EXISTS usuarios (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    nome      TEXT    NOT NULL,
    email     TEXT    NOT NULL UNIQUE,
    senha     TEXT    NOT NULL,
    criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Insere dados apenas se a tabela estiver vazia (evita duplicatas ao reiniciar)
const totalFilmes = db.prepare('SELECT COUNT(*) as total FROM filmes').get();

if (totalFilmes.total === 0) {
  // Insere os gêneros
  const insertGenero = db.prepare('INSERT INTO generos (nome) VALUES (?)');
  const generos = ['Ação', 'Drama', 'Comédia', 'Terror', 'Ficção Científica', 'Animação'];
  generos.forEach(g => insertGenero.run(g));

  // Insere 20 filmes
  const insertFilme = db.prepare(`
    INSERT INTO filmes (titulo, diretor, ano, nota, genero_id) VALUES (?, ?, ?, ?, ?)
  `);
  const filmes = [
    ['Interestelar',          'Christopher Nolan',    2014, 9.0, 5],
    ['O Poderoso Chefão',     'Francis Ford Coppola', 1972, 9.2, 2],
    ['Matrix',                'Wachowski Sisters',   1999, 8.7, 5],
    ['Clube da Luta',         'David Fincher',       1999, 8.8, 2],
    ['O Senhor dos Anéis',    'Peter Jackson',       2001, 8.8, 1],
    ['Forrest Gump',          'Robert Zemeckis',     1994, 8.8, 2],
    ['O Silêncio dos Inocentes', 'Jonathan Demme',   1991, 8.6, 4],
    ['Gladiador',             'Ridley Scott',        2000, 8.5, 1],
    ['Pulp Fiction',          'Quentin Tarantino',   1994, 8.9, 2],
    ['A Origem',              'Christopher Nolan',   2010, 8.8, 5],
    ['WALL-E',                'Andrew Stanton',      2008, 8.4, 6],
    ['Up - Altas Aventuras',  'Pete Docter',         2009, 8.2, 6],
    ['Parasita',              'Bong Joon-ho',        2019, 8.5, 2],
    ['Coringa',               'Todd Phillips',       2019, 8.4, 2],
    ['Mad Max: Estrada da Fúria', 'George Miller',   2015, 8.1, 1],
    ['Whiplash',              'Damien Chazelle',     2014, 8.5, 2],
    ['Her',                   'Spike Jonze',         2013, 8.0, 5],
    ['O Grande Lebowski',     'Joel Coen',           1998, 8.1, 3],
    ['Corra!',                'Jordan Peele',        2017, 7.7, 4],
    ['Duna',                  'Denis Villeneuve',    2021, 8.0, 5],
  ];
  filmes.forEach(f => insertFilme.run(...f));

  console.log('✅ Banco de dados criado com 20 filmes!');
}

module.exports = db;