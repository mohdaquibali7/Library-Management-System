const Book = require('../models/Book');
const Author = require('../models/Author');

// Create book
exports.createBook = async (req, res, next) => {
    try {
        const { title, genre, publishedYear , authorId, ratings } = req.body;
        if (!title || !genre || !authorId) {
            return res.status(400).json({ message: 'title, genre and authorId are required' });
        }
        // check author exists
        const author = await Author.findById(authorId);
        if(!author) return res.status(400).json({ message: 'Invalid authorId' });

        const book = new Book({ title, genre, publishedYear, authorId, ratings});
        await book.save();
        res.status(201).json(book);
    } catch (err) { next(err); }
};

// Get books with search, sort, pagination, and populate author
exports.getBooks = async (req, res, next) => {
    try {
        let { page = 1, limit = 20, search, genre, author, sort } = req.query;
        page = parseInt(page);
        limit = parseInt(limit);

        const filter = {};
        if (search) {
            // text search on title and genre (requires text index)
            filter.$text = { $search: search };
        }
        if (genre) filter.genre = { $regex: `^${genre}$` , $options: 'i' };
        if (author) filter.authorId = author;

        let query = Book.find(filter).populate('authorId', 'name bio birthYear');

        //sorting
        if(sort) {
            if (sort === 'year') query = query.sort({ publishedYear: 1 });
            else if (sort === '-year') query = query.sort({ publishedYear: -1 });
            else query = query.sort(sort); // arbitrary field
        } else {
            query = query.sort({ createdAt: -1 });
        }

        const total = await Book.countDocuments(filter);
        const books = await query.skip((page - 1) * limit).limit(limit).exec();

        res.json({ total, page, limit, books });
    } catch (err) { next(err); }
};

// Get single book (populated)
exports.getBookById = async (req, res, next) => {
    try {
        const book = await Book.findById(req.params.id).populate('authorId', 'name bio birthYear');
        if (!book) return res.status(404).json({ message: 'Book not found' });
        res.json(book);
    } catch (err) { next(err); }
};

//update book
exports.updateBook = async (req, res, next) => {
    try {
        const updates = (({ title, genre, publishedYear, authorId, ratings }) => ({ title, genre, publishedYear, authorId, ratings }))(req.body);
    if (updates.authorId) {
        const author = await Author.findById(updates.authorId);
        if (!author) return res.status(400).json({ message: 'Invalid authorId' });
    }
    const book = await Book.findByIdAndUpdate(req.params.id, updates,
        { new: true, runValidators: true });
        if(!book) return res.status(404).json({ message: 'Book not found' });
        res.json(book);
    } catch (err) { next(err); }
};

// Delete book
exports.deleteBook = async (req, res, next) => {
    try {
        const book = await Book.findByIdAndDelete(req.params.id);
        if (!book) return res.status(404).json({ message: 'Book not found' });
        res.json({ message: 'Book deleted successfully' });
    } catch (err) { next(err); }
};

//add rating to book
exports.addRating = async (req, res, next) => {
    try {
        const { rating } = req.body;
        if (typeof rating !== 'number' || rating < 0 || rating > 5) {
            return res.status(400).json({ message: 'rating must be a number between 0 and 5' });
        }
        const book  = await Book.findById(req.params.id);
        if (!book) return res.status(404).json({ message: 'Book not found' });
        book.ratings.push(rating);
        await book.save();
        res.json(book);
    } catch (err) { next(err); }
};

// Get average rating
exports.getAverageRating = async  (req, res, next) => {
    try {
        const book = await Book.findById(req.params.id).select('ratings');
        if(!book) return res.status(404).json({ message: 'Book not found'});
        const { ratings } = book;
        if ( !ratings || ratings.length === 0) return res.json({ average: null, count: 0});
        const sum = ratings.reduce((a, b) => a + b, 0);
        const avg = sum / ratings.length;
        res.json({ average: parseFloat(avg.toFixed(2)), count: ratings.length });
    } catch (err) { next(err); }
};