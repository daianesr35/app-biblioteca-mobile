import express from "express";
import cors from "cors";
import { Low } from "lowdb";
import { JSONFile } from "lowdb/node";
import { nanoid } from "nanoid";

// Inicialização do servidor
const app = express();
app.use(cors());
app.use(express.json());

// Configuração do Banco em arquivo JSON
const adapter = new JSONFile("./db.json");
const db = new Low(adapter, { books: [] });

//Inicialização do arquivo
async function initDb() {
  await db.read();
  db.data ||= { books: [] };
  await db.write();
}

// Deixa o ISBN só com números
function normalizeIsbn(isbn) {
  if (!isbn) return "";
  return String(isbn).replace(/[^0-9Xx]/g, "").toUpperCase(); // remove hífens/espaços
}

// GET /books (listar)
app.get("/books", async (req, res) => {
  await db.read();
  res.json(db.data.books);
});

// GET /books/:id (detalhar)
app.get("/books/:id", async (req, res) => {
  await db.read();
  const book = db.data.books.find(b => b.id === req.params.id);
  if (!book) return res.status(404).json({ message: "Livro não encontrado" });
  res.json(book);
});

// POST /books (criar)
app.post("/books", async (req, res) => {
  const { title, author, isbn } = req.body;

  if (!title || !author) {
    return res.status(400).json({ message: "Título e autor são obrigatórios" });
  }

  await db.read();

  const newBook = {
    id: nanoid(),
    title: String(title).trim(),
    author: String(author).trim(),
    isbn: normalizeIsbn(isbn),
    status: "available", // disponível | emprestado
    loan: null
  };

  db.data.books.push(newBook);
  await db.write();

  res.status(201).json(newBook);
});

// PUT /books/:id (editar ou emprestar/devolver)
app.put("/books/:id", async (req, res) => {
  await db.read();
  const idx = db.data.books.findIndex(b => b.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: "Livro não encontrado" });

  const current = db.data.books[idx];
  const { title, author, isbn, status, loan } = req.body;

  const updated = {
    ...current,
    title: title !== undefined ? String(title).trim() : current.title,
    author: author !== undefined ? String(author).trim() : current.author,
    isbn: isbn !== undefined ? normalizeIsbn(isbn) : current.isbn,
    status: status !== undefined ? status : current.status,
    loan: loan !== undefined ? loan : current.loan
  };

  // Regras simples: se status disponível, emprestado deve ser null
  if (updated.status === "available") updated.loan = null;

  db.data.books[idx] = updated;
  await db.write();

  res.json(updated);
});

// DELETE /books/:id (excluir)
app.delete("/books/:id", async (req, res) => {
  await db.read();
  const before = db.data.books.length;
  db.data.books = db.data.books.filter(b => b.id !== req.params.id);

  if (db.data.books.length === before) {
    return res.status(404).json({ message: "Livro não encontrado" });
  }

  await db.write();
  res.status(204).send();
});

// Rota testar se a API está funcionando
app.get("/", (req, res) => res.send("API Biblioteca OK"));

const PORT = 3333;

initDb().then(() => {
  app.listen(PORT, () => {
    console.log(`API rodando em http://localhost:${PORT}`);
  });
});
