const express = require('express');
const morgan = require('morgan');
const cors = require('cors');

const authorsRouter = require('./routes/authors');
const booksRouter = require('./routes/books');

const app = express();

app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

app.use('/api/authors', authorsRouter);
app.use('/api/books', booksRouter);

//404
app.use((req, res) => {
    res.status(404).json({ message: 'Not Found' });
});

//error handler
app.use((err, req, res, next) => {
    console.log(err);
    const status = err.status || 500;
    res.status(status).json({ message: err.message || 'Internal Server Error'
    });
});

module.exports = app;