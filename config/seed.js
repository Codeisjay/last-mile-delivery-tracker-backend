const bcrypt = require('bcryptjs');
const Zone = require('../models/Zone');
const RateCard = require('../models/RateCard');
const User = require('../models/User');
const Order = require('../models/Order');

async function seedInitialData() {
  try {
    const zoneA = await Zone.findOneAndUpdate(
      { zoneName: 'Zone A' },
      { zoneName: 'Zone A', pincodes: ['560001', '560002', '560003'] },
      { upsert: true, new: true }
    );
    const zoneB = await Zone.findOneAndUpdate(
      { zoneName: 'Zone B' },
      { zoneName: 'Zone B', pincodes: ['400001', '400002', '400003'] },
      { upsert: true, new: true }
    );

    await RateCard.findOneAndUpdate(
      { orderType: 'B2C' },
      {
        orderType: 'B2C',
        intraZone: { baseWeight: 2, basePrice: 50, extraKgPrice: 25 },
        interZone: { baseWeight: 2, basePrice: 75, extraKgPrice: 35 },
        codCharge: 20,
      },
      { upsert: true, new: true }
    );

    await RateCard.findOneAndUpdate(
      { orderType: 'B2B' },
      {
        orderType: 'B2B',
        intraZone: { baseWeight: 5, basePrice: 80, extraKgPrice: 20 },
        interZone: { baseWeight: 5, basePrice: 120, extraKgPrice: 30 },
        codCharge: 25,
      },
      { upsert: true, new: true }
    );

    const adminPassword = await bcrypt.hash('Admin@1234', 10);
    await User.findOneAndUpdate(
      { email: 'admin@lastmile.com' },
      {
        name: 'Admin User',
        email: 'admin@lastmile.com',
        password: adminPassword,
        role: 'Admin',
        phone: '9999999999',
        address: 'Admin Office',
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    const agentPassword = await bcrypt.hash('Agent@1234', 10);
    const agent = await User.findOneAndUpdate(
      { email: 'agent@lastmile.com' },
      {
        name: 'Delivery Agent',
        email: 'agent@lastmile.com',
        password: agentPassword,
        role: 'Delivery Agent',
        phone: '8888888888',
        address: 'Agent Hub',
        available: true,
        currentLocation: { type: 'Point', coordinates: [77.5946, 12.9716] },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    const customerPassword = await bcrypt.hash('Customer@1234', 10);
    const customer = await User.findOneAndUpdate(
      { email: 'customer@lastmile.com' },
      {
        name: 'Customer User',
        email: 'customer@lastmile.com',
        password: customerPassword,
        role: 'Customer',
        phone: '7777777777',
        address: 'Customer Address',
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    await Order.findOneAndUpdate(
      { customer: customer._id, pickupAddress: 'Pickup Street 1' },
      {
        customer: customer._id,
        pickupAddress: 'Pickup Street 1',
        dropAddress: 'Drop Street 1',
        pickupPincode: '560001',
        dropPincode: '400001',
        pickupZone: 'Zone A',
        dropZone: 'Zone B',
        package: {
          length: 40,
          breadth: 30,
          height: 20,
          actualWeight: 2,
          volumetricWeight: 4.8,
          billableWeight: 4.8,
        },
        business: { orderType: 'B2C', paymentType: 'Prepaid' },
        pricing: { totalCharge: 110 },
        assignment: { assignedAgent: agent._id },
        status: 'Assigned',
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    console.log('Seed data initialized');
  } catch (error) {
    console.error('Seed error', error.message);
  }
}

module.exports = seedInitialData;
