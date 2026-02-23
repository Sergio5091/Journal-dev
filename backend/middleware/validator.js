const validateEntry = (req, res, next) => {
    const { type, title, content } = req.body;
    // Validation des champs requis
    if(!type || !title || !content) {
        return res.status(400).json({ message: 'Tous les champs (type, title, content) sont requis.' });
    }
    // Validation du type
    const validTypes = ['learning', 'discovery', 'concept', 'bug', 'tip'];
    if(!validTypes.includes(type)) {
        return res.status(400).json({ message: `Le type doit être l'un des suivants : ${validTypes.join(', ')}.` });
    }
    // Validation de la longueur du titre
    if(title.trim().length < 3 || title.trim().length > 150) {
        return res.status(400).json({ message: 'Le titre doit contenir entre 3 et 150 caractères.' });
        
    }
    // Validation du contenu
    if(content.trim().length < 10 || content.trim().length > 1000) {
        return res.status(400).json({ message: 'Le contenu doit contenir entre 10 et 1000 caractères.' });
    }
    next(); // Si toutes les validations passent, continuer vers la route suivante
}
exports.validateEntry = validateEntry;