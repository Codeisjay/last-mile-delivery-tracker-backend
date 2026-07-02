const Order = require('../models/Order');
const TrackingHistory = require('../models/TrackingHistory');
const User = require('../models/User');
const { calculateCharge } = require('../services/rateEngine');
const { sendMail } = require('../utils/email');
const { canTransition } = require('../services/orderWorkflow');

const addTracking = async (orderId, status, actorId) => {
  await TrackingHistory.create({ orderId, status, actor: actorId });
};

const notify = async (order, status) => {
  const customer = await User.findById(order.customer);
  if (!customer?.email) return;
  try {
    await sendMail({
      to: customer.email,
      subject: `Order ${status}`,
      html: `<p>Your order status is now <strong>${status}</strong>.</p>`,
    });
  } catch (error) {
    console.warn(`Notification failed for ${customer.email}: ${error.message}`);
  }
};

exports.createOrder = async (req, res) => {
  try {
    const { pickupAddress, dropAddress, pickupPincode, dropPincode, package, business, paymentType, orderType } = req.body;
    const normalizedBusiness = {
      orderType: business?.orderType || orderType || 'B2C',
      paymentType: business?.paymentType || paymentType || 'Prepaid',
    };
    const pricing = await calculateCharge({ pickupPincode, dropPincode, package, business: normalizedBusiness, paymentType: normalizedBusiness.paymentType });
    const order = await Order.create({
      customer: req.user._id,
      pickupAddress,
      dropAddress,
      pickupPincode,
      dropPincode,
      pickupZone: pricing.pickupZone,
      dropZone: pricing.dropZone,
      package: { ...package, volumetricWeight: pricing.volumetricWeight, billableWeight: pricing.billableWeight },
      business: normalizedBusiness,
      pricing: { totalCharge: pricing.totalCharge },
      status: 'Created',
    });
    await addTracking(order._id, 'Created', req.user._id);
    await notify(order, 'Created');
    res.status(201).json(order);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.previewCharge = async (req, res) => {
  try {
    const result = await calculateCharge(req.body);
    res.json(result);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.getOrders = async (req, res) => {
  try {
    const filter = {};
    if (req.user.role === 'Customer') filter.customer = req.user._id;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.zone) filter.dropZone = req.query.zone;
    if (req.query.agent) filter['assignment.assignedAgent'] = req.query.agent;
    const orders = await Order.find(filter).populate('customer').populate('assignment.assignedAgent');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('customer').populate('assignment.assignedAgent');
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (req.user.role === 'Customer' && order.customer._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    const history = await TrackingHistory.find({ orderId: order._id }).sort({ timestamp: 1 }).populate('actor');
    res.json({ order, history });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    const current = order.status;
    const next = req.body.status;
    if (!canTransition(current, next)) return res.status(400).json({ message: 'Invalid status transition' });
    order.status = next;
    await order.save();
    await addTracking(order._id, next, req.user._id);
    await notify(order, next);
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.rescheduleOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    order.rescheduleDate = req.body.rescheduleDate;
    order.status = 'Rescheduled';
    await order.save();
    await addTracking(order._id, 'Rescheduled', req.user._id);
    await notify(order, 'Rescheduled');
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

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
    await addTracking(order._id, 'Assigned', req.user._id);
    await notify(order, 'Assigned');
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.autoAssignAgent = async (req, res) => {
  try {
    const { orderId } = req.body;
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    
    // FIX #1: Use actual drop location coordinates based on zone instead of hardcoded [0, 0]
    let dropCoordinates = [77.5946, 12.9716]; // Default: Bangalore (Zone A center)
    if (order.dropZone === 'Zone B') {
      dropCoordinates = [72.8479, 19.0760]; // Mumbai (Zone B center)
    }
    
    const agents = await User.find({ 
      role: 'Delivery Agent', 
      available: true, 
      currentLocation: { $exists: true } 
    }).where('currentLocation.coordinates').ne([0, 0]);
    
    if (!agents.length) {
      return res.status(200).json({ message: 'No available agents', order });
    }
    
    let nearest = null;
    let minDistance = Infinity;
    const maxServiceRadius = 50000; // 50km service radius
    
    for (const agent of agents) {
      const [lng, lat] = agent.currentLocation.coordinates;
      // Calculate Euclidean distance (Note: future improvement to use Haversine for geodesic distance)
      const distance = Math.sqrt(Math.pow(lng - dropCoordinates[0], 2) + Math.pow(lat - dropCoordinates[1], 2));
      
      // Skip agents outside service radius
      if (distance > maxServiceRadius) {
        continue;
      }
      
      // Find nearest agent
      if (distance < minDistance) {
        minDistance = distance;
        nearest = agent;
      }
    }
    
    if (nearest) {
      order.assignment.assignedAgent = nearest._id;
      order.status = 'Assigned';
      await order.save();
      await addTracking(order._id, 'Assigned', req.user?._id || nearest._id);
      await notify(order, 'Assigned');
      return res.json({ 
        message: 'Auto assigned', 
        order,
        assignedAgent: nearest.name,
        distance: minDistance.toFixed(2)
      });
    }
    res.status(200).json({ message: 'No agent within service radius', order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
