const mongoose = require('mongoose');

const entrySchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ['learning', 'discovery', 'concept', 'bug', 'tip'], 
        required: [true, 'Le type est obligatoire']
    }, 
    title: {
        type: String,
        required: [true, 'Le titre est obligatoire'],
        trim: true,
        maxlength: [150, 'Le titre ne peut pas dépasser 150 caractères']
    },
    content: {
        type: String,
        required: [true, 'Le contenu est obligatoire'],
        trim: true
    },
    date: {
        type: Date,
        default: Date.now
    }
    
},{ 
    timestamps: true 

});

module.exports = mongoose.model('Entry', entrySchema);