const express = require("express");
const books = require("./books");

const app = express();
const users = new Map();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const findBook = isbn => books.find(book => book.isbn === String(isbn));

app.get("/", (_req, res) => res.json(books));
app.get("/isbn/:isbn", (req, res) => {
  const book = findBook(req.params.isbn);
  if (!book) return res.status(404).json({ error: "Book not found" });
  res.json(book);
});
app.get("/author/:author", (req, res) => {
  const author = req.params.author.toLowerCase();
  res.json(books.filter(book => book.author.toLowerCase() === author));
});
app.get("/title/:title", (req, res) => {
  const title = req.params.title.toLowerCase();
  res.json(books.filter(book => book.title.toLowerCase() === title));
});
app.get("/review/:isbn", (req, res) => {
  const book = findBook(req.params.isbn);
  if (!book) return res.status(404).json({ error: "Book not found" });
  res.json(book.reviews);
});

app.post("/register", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: "username and password are required" });
  if (users.has(username)) return res.status(409).json({ error: "User already exists" });
  users.set(username, password);
  res.status(201).json({ message: "User successfully registered", username });
});
app.post("/login", (req, res) => {
  const { username, password } = req.body;
  if (users.get(username) !== password) return res.status(401).json({ error: "Invalid credentials" });
  res.json({ message: "Login successful", username });
});
app.put("/review/:isbn", (req, res) => {
  const book = findBook(req.params.isbn);
  const { username, review } = req.body;
  if (!book) return res.status(404).json({ error: "Book not found" });
  if (!username || !review) return res.status(400).json({ error: "username and review are required" });
  book.reviews[username] = review;
  res.json({ message: "Review added/updated successfully", reviews: book.reviews });
});
app.delete("/review/:isbn", (req, res) => {
  const book = findBook(req.params.isbn);
  const username = req.body.username || req.query.username;
  if (!book) return res.status(404).json({ error: "Book not found" });
  if (username) delete book.reviews[username];
  else Object.keys(book.reviews).forEach(key => delete book.reviews[key]);
  res.json({ message: "Review deleted successfully", reviews: book.reviews });
});

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`Book Review API listening on port ${port}`));
}
module.exports = app;
