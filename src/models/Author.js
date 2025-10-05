const mongoose = require('mongoose');

const authorSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    bio: { type: String, default: '' },
    birthYear:{ type: Number }
}, {
    timestamps: true
});

// Optionally add any indexes
authorSchema.index({ name: 1 });

module.exports = mongoose.model('Author', authorSchema);