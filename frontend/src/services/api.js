import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000';
const ENTRIES_URL = `${API_BASE_URL}/entries`;
const PLANS_URL = `${API_BASE_URL}/plans`;

/**
 * Récupère toutes les entrées du journal
 * @returns {Promise<Array>} Liste des entrées
 */
export async function getEntries() {
  try {
    const response = await axios.get(ENTRIES_URL);
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la récupération des entrées:', error.message);
    throw error;
  }
}

/**
 * Crée une nouvelle entrée
 * @param {Object} data - Données de l'entrée
 * @param {string} data.type - Type d'entrée (learning, discovery, concept, bug, tip)
 * @param {string} data.title - Titre de l'entrée
 * @param {string} data.content - Contenu de l'entrée
 * @returns {Promise<Object>} L'entrée créée
 */
export async function createEntry(data) {
  try {
    const response = await axios.post(ENTRIES_URL, data);
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la création de l\'entrée:', error.message);
    throw error;
  }
}

/**
 * Supprime une entrée par son ID
 * @param {string} id - ID de l'entrée à supprimer
 * @returns {Promise<Object>} Message de confirmation
 */
export async function deleteEntry(id) {
  try {
    const response = await axios.delete(`${ENTRIES_URL}/${id}`);
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la suppression de l\'entrée:', error.message);
    throw error;
  }
}

/**
 * Génère un nouveau plan hebdomadaire basé sur les entrées
 * @returns {Promise<Object>} Le plan généré
 */
export async function generatePlan() {
  try {
    const response = await axios.post(`${PLANS_URL}/generate`);
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la génération du plan:', error.message);
    throw error;
  }
}

/**
 * Récupère le dernier plan généré
 * @returns {Promise<Object>} Le dernier plan
 */
export async function getLatestPlan() {
  try {
    const response = await axios.get(`${PLANS_URL}/latest`);
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la récupération du dernier plan:', error.message);
    throw error;
  }
}
