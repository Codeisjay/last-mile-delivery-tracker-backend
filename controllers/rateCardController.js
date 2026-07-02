const RateCard = require('../models/RateCard');

exports.createRateCard = async (req, res) => {
  try {
    const rateCard = await RateCard.create(req.body);
    res.status(201).json(rateCard);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.getRateCards = async (req, res) => {
  try {
    const cards = await RateCard.find();
    res.json(cards);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateRateCard = async (req, res) => {
  try {
    const card = await RateCard.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!card) return res.status(404).json({ message: 'Rate card not found' });
    res.json(card);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.deleteRateCard = async (req, res) => {
  try {
    const card = await RateCard.findByIdAndDelete(req.params.id);
    if (!card) return res.status(404).json({ message: 'Rate card not found' });
    res.json({ message: 'Rate card deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
