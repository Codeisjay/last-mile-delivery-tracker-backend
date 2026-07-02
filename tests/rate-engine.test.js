const assert = require('assert');
const Zone = require('../models/Zone');
const RateCard = require('../models/RateCard');
const { calculateCharge } = require('../services/rateEngine');

describe('rate engine', () => {
  beforeEach(() => {
    Zone.findOne = async ({ pincodes }) => {
      if (pincodes === '400001') {
        return { zoneName: 'Zone B' };
      }
      return { zoneName: 'Zone A' };
    };

    RateCard.findOne = async () => ({
      orderType: 'B2C',
      intraZone: { baseWeight: 2, basePrice: 50, extraKgPrice: 25 },
      interZone: { baseWeight: 2, basePrice: 75, extraKgPrice: 35 },
      codCharge: 20,
    });
  });

  it('supports top-level orderType and applies COD for inter-zone orders', async () => {
    const result = await calculateCharge({
      pickupPincode: '560001',
      dropPincode: '400001',
      package: { length: 40, breadth: 30, height: 20, actualWeight: 2 },
      business: { paymentType: 'COD' },
      orderType: 'B2C',
      paymentType: 'COD'
    });

    assert.strictEqual(result.volumetricWeight, 4.8);
    assert.strictEqual(result.billableWeight, 4.8);
    assert.strictEqual(result.totalCharge, 200);
  });
});
