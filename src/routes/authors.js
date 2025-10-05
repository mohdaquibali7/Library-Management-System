const express = require('express');
const router = express.Router();
const authors = require('../controllers/authorsController');

// crud for authors
router.post('/', authors.createAuthor);
router.get('/', authors.getAuthors);
router.get('/:id', authors.getAuthorById);
router.put('/:id', authors.updateAuthor);
router.delete('/:id', authors.deleteAuthor);

module.exports = router;