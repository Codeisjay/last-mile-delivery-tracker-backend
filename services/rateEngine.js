const Zone = require('../models/Zone');
const RateCard = require('../models/RateCard');

const calculateVolumetricWeight = ({ length, breadth, height }) => {
  return (length * breadth * height) / 5000;
};

exports.getZoneByPincode = async (pincode) => {
  const zone = await Zone.findOne({ pincodes: pincode });
  return zone ? zone.zoneName : null;
};

exports.calculateCharge = async ({ pickupPincode, dropPincode, package, business, paymentType, orderType }) => {
  const pickupZone = await exports.getZoneByPincode(pickupPincode);
  const dropZone = await exports.getZoneByPincode(dropPincode);
  if (!pickupZone || !dropZone) {
    throw new Error('Invalid pickup or drop pincode');
  }

  const effectiveOrderType = business?.orderType || orderType || 'B2C';
  const effectivePaymentType = business?.paymentType ?? paymentType ?? 'Prepaid';
  const volumetricWeight = calculateVolumetricWeight(package);
  const billableWeight = Math.max(package.actualWeight, volumetricWeight);
  const isInterZone = pickupZone !== dropZone;
  const rateCard = await RateCard.findOne({ orderType: effectiveOrderType });
  if (!rateCard) {
    throw new Error('No rate card found for selected order type');
  }

  const selectedRate = isInterZone ? rateCard.interZone : rateCard.intraZone;
  const baseWeight = selectedRate.baseWeight;
  const basePrice = selectedRate.basePrice;
  const extraKgPrice = selectedRate.extraKgPrice;
  let totalCharge = basePrice;

  if (billableWeight > baseWeight) {
    const extraKg = Math.ceil(billableWeight - baseWeight);
    totalCharge += extraKg * extraKgPrice;
  }

  if (effectivePaymentType === 'COD') {
    totalCharge += rateCard.codCharge;
  }

  return {
    pickupZone,
    dropZone,
    volumetricWeight,
    billableWeight,
    totalCharge,
    orderType: effectiveOrderType,
    paymentType: effectivePaymentType,
    isInterZone,
    rateCard: {
      baseWeight: selectedRate.baseWeight,
      basePrice: selectedRate.basePrice,
      extraKgPrice: selectedRate.extraKgPrice,
      codCharge: rateCard.codCharge,
    },
  };
};
