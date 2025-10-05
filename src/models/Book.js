const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true},
    genre: { type: String, required: true, trim: true},
    publishedYear: { type: Number},
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Author', required: true },
    ratings: { type: [Number], default: [] } // bonus: ratings array
}, {
    timestamps: true
});

bookSchema.index({ title: 'text', genre: 'text' });// helpful for search

module.exports = mongoose.model('Book', bookSchema);