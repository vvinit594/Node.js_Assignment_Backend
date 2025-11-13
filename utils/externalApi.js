/**
 * External API Service
 * Integrates with CountriesNow API for location data
 * API Documentation: https://documenter.getpostman.com/view/1134062/T1LJjU52
 */

const axios = require('axios');

const BASE_URL = process.env.COUNTRIES_API_URL || 'https://countriesnow.space/api/v0.1';

/**
 * Get all countries
 * @returns {Promise<Array>} List of countries
 */
const getAllCountries = async () => {
  try {
    const response = await axios.get(`${BASE_URL}/countries`);
    
    if (response.data.error) {
      throw new Error(response.data.msg);
    }

    // Extract country names
    const countries = response.data.data.map(country => ({
      name: country.country,
      iso2: country.iso2,
      iso3: country.iso3
    }));

    return countries.sort((a, b) => a.name.localeCompare(b.name));
  } catch (error) {
    console.error('Error fetching countries:', error.message);
    throw new Error('Failed to fetch countries from external API');
  }
};

/**
 * Get states for a specific country
 * @param {string} country - Country name
 * @returns {Promise<Array>} List of states
 */
const getStatesByCountry = async (country) => {
  try {
    const response = await axios.post(`${BASE_URL}/countries/states`, {
      country: country
    });

    if (response.data.error) {
      throw new Error(response.data.msg);
    }

    const states = response.data.data.states.map(state => ({
      name: state.name,
      state_code: state.state_code
    }));

    return states.sort((a, b) => a.name.localeCompare(b.name));
  } catch (error) {
    console.error('Error fetching states:', error.message);
    throw new Error(`Failed to fetch states for ${country}`);
  }
};

/**
 * Get cities for a specific state and country
 * @param {string} country - Country name
 * @param {string} state - State name
 * @returns {Promise<Array>} List of cities
 */
const getCitiesByState = async (country, state) => {
  try {
    const response = await axios.post(`${BASE_URL}/countries/state/cities`, {
      country: country,
      state: state
    });

    if (response.data.error) {
      throw new Error(response.data.msg);
    }

    const cities = response.data.data.map(city => ({ name: city }));
    return cities.sort((a, b) => a.name.localeCompare(b.name));
  } catch (error) {
    console.error('Error fetching cities:', error.message);
    throw new Error(`Failed to fetch cities for ${state}, ${country}`);
  }
};

/**
 * Get country details including states
 * @param {string} country - Country name
 * @returns {Promise<Object>} Country details with states
 */
const getCountryDetails = async (country) => {
  try {
    const response = await axios.post(`${BASE_URL}/countries/states`, {
      country: country
    });

    if (response.data.error) {
      throw new Error(response.data.msg);
    }

    return response.data.data;
  } catch (error) {
    console.error('Error fetching country details:', error.message);
    throw new Error(`Failed to fetch details for ${country}`);
  }
};

/**
 * Search countries by name
 * @param {string} searchTerm - Search term
 * @returns {Promise<Array>} Filtered countries
 */
const searchCountries = async (searchTerm) => {
  try {
    const countries = await getAllCountries();
    
    const filtered = countries.filter(country =>
      country.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return filtered;
  } catch (error) {
    console.error('Error searching countries:', error.message);
    throw error;
  }
};

module.exports = {
  getAllCountries,
  getStatesByCountry,
  getCitiesByState,
  getCountryDetails,
  searchCountries
};
