/**
 * Location Controller
 * Handles location-related operations using external API
 */

const {
  getAllCountries,
  getStatesByCountry,
  getCitiesByState,
  getCountryDetails,
  searchCountries
} = require('../utils/externalApi');

/**
 * @desc    Get all countries
 * @route   GET /api/locations/countries
 * @access  Public
 */
const getCountries = async (req, res) => {
  try {
    const { search } = req.query;

    let countries;
    
    if (search) {
      countries = await searchCountries(search);
    } else {
      countries = await getAllCountries();
    }

    res.status(200).json({
      success: true,
      count: countries.length,
      data: countries
    });
  } catch (error) {
    console.error('Get countries error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error fetching countries',
      error: error.message
    });
  }
};

/**
 * @desc    Get states by country
 * @route   GET /api/locations/states/:country
 * @access  Public
 */
const getStates = async (req, res) => {
  try {
    const { country } = req.params;

    if (!country) {
      return res.status(400).json({
        success: false,
        message: 'Country name is required'
      });
    }

    const states = await getStatesByCountry(country);

    res.status(200).json({
      success: true,
      country: country,
      count: states.length,
      data: states
    });
  } catch (error) {
    console.error('Get states error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error fetching states',
      error: error.message
    });
  }
};

/**
 * @desc    Get cities by state and country
 * @route   GET /api/locations/cities/:country/:state
 * @access  Public
 */
const getCities = async (req, res) => {
  try {
    const { country, state } = req.params;

    if (!country || !state) {
      return res.status(400).json({
        success: false,
        message: 'Both country and state are required'
      });
    }

    const cities = await getCitiesByState(country, state);

    res.status(200).json({
      success: true,
      country: country,
      state: state,
      count: cities.length,
      data: cities
    });
  } catch (error) {
    console.error('Get cities error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error fetching cities',
      error: error.message
    });
  }
};

/**
 * @desc    Get country details including all states
 * @route   GET /api/locations/country-details/:country
 * @access  Public
 */
const getCountryInfo = async (req, res) => {
  try {
    const { country } = req.params;

    if (!country) {
      return res.status(400).json({
        success: false,
        message: 'Country name is required'
      });
    }

    const countryDetails = await getCountryDetails(country);

    res.status(200).json({
      success: true,
      data: countryDetails
    });
  } catch (error) {
    console.error('Get country info error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error fetching country details',
      error: error.message
    });
  }
};

module.exports = {
  getCountries,
  getStates,
  getCities,
  getCountryInfo
};
