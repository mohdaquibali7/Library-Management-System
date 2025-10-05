const express = require('express');
const router = express.Router();
const books = require('../controllers/booksController');

// crud for books
router.post('/', books.createBook);
router.get('/', books.getBooks);
router.get('/:id', books.getBookById);
router.put('/:id', books.updateBook);
router.delete('/:id', books.deleteBook);

// ratings
router.post('/:id/ratings', books.addRating);
router.get('/:id/ratings/average', books.getAverageRating);

module.exports = router;