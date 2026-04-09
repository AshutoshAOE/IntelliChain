const locationService = require('../services/locationService');

exports.getDistance = async (req, res) => {
  try {
    const { origin, destination } = req.query;
    if (!origin || !destination) {
      return res.status(400).json({ message: "Both 'origin' and 'destination' query parameters are required." });
    }

    const distanceData = await locationService.getDistance(origin, destination);

    res.json({
      origin,
      destination,
      distanceText: distanceData.distanceText,
      distanceValue: distanceData.distanceValue,
      durationText: distanceData.durationText
    });
  } catch (error) {
    console.error('Error in locationController:', error);
    res.status(500).json({ message: 'Error calculating distance', error: error.message });
  }
};
