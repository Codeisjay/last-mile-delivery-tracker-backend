const Order = require('../models/Order');
const User = require('../models/User');

exports.assignAgent = async (req, res) => {
  try {
    const { orderId, agentId } = req.body;
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    const agent = await User.findById(agentId);
    if (!agent || agent.role !== 'Delivery Agent') return res.status(400).json({ message: 'Invalid agent' });
    order.assignment.assignedAgent = agentId;
    order.status = 'Assigned';
    await order.save();
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.autoAssign = async (req, res) => {
  try {
    const { orderId } = req.body;
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    const agents = await User.find({ role: 'Delivery Agent', available: true });
    if (!agents.length) {
      return res.json({ message: 'No available agents', order });
    }
    const nearest = agents.reduce((best, agent) => {
      const [lng, lat] = agent.currentLocation.coordinates;
      const distance = Math.sqrt(lng * lng + lat * lat);
      if (!best || distance < best.distance) return { agent, distance };
      return best;
    }, null);
    if (nearest) {
      order.assignment.assignedAgent = nearest.agent._id;
      order.status = 'Assigned';
      await order.save();
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
