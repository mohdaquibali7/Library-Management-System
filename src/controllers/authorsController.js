const Author = require('../models/Author');
const Book = require('../models/Book');

//create author
exports.createAuthor = async (req, res, next) => {
    try {
        const { name, bio, birthYear } = req.body;
        if(!name) return res.status(400).json({ message: 'name is required' });
        const author = new Author({ name, bio, birthYear });
        await author.save();
        res.status(201).json(author);
    } catch (err) { next(err); }
};

//Get all authors (with optional pagination)
exports.getAuthors = async (req, res, next) => {
    try {
        const { page = 1, limit = 20, search } = req.query;
        const filter = {};
        if(search) filter.name = { $regex: search, $options: 'i' };
        const authors = await Author.find(filter)
        .skip((page - 1) * limit)
        .limit(parseInt(limit))
        .sort({ name: 1});
        res.json(authors);
    } catch (err) { next(err); }
};

// Get single author (with their books)
exports.getAuthorById = async (req, res, next) => {
    try {
        const author = await Author.findById(req.params.id);
        if(!author) return res.status(404).json({ message: 'Author not found' });

        //optionally populate books
        const books = await Book.find({ authorId: author._id });
        res.json({ author, books });
    } catch (err) { next(err); }
};

// update author
exports.updateAuthor = async (req, res, next) => {
    try {
        const updates = (({ name, bio, birthYear }) => ({ name, bio, birthYear }))(req.body);
        const author = await Author.findByIdAndUpdate(req.params.id, updates,
            { new: true, runValidators: true });
                if(!author) return res.status(404).json({ message: 'Author not found' });
                res.json(author);
    } catch (err) { next(err); }
};

//Delete author
// Strategy: cascade delete books for this author. if you prefer preventing deletion. when books exist. change accordingly.
exports.deleteAuthor = async (req, res, next) => {
    try {
        const authorid = req.params.id;
        const author = await Author.findByIdAndDelete(authorid);
            if(!author) return res.status(404).json({ message: 'Author not found' });

            // Delete books referencing this author (cascading delete)
            await  Book.deleteMany({ authorid });

            await author.deleteOne();
            res.json({ message: 'Author and their books deleted successfully'});
    } catch (err) { next(err); }
};