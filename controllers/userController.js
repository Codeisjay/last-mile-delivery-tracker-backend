const User = require('../models/User');

exports.getProfile = async (req, res) => {
  res.json(req.user);
};
