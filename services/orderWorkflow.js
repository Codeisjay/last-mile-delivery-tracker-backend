const allowedTransitions = {
  Created: ['Assigned'],
  Assigned: ['Picked Up'],
  'Picked Up': ['In Transit'],
  'In Transit': ['Out for Delivery'],
  'Out for Delivery': ['Delivered', 'Failed'],
  Failed: ['Rescheduled'],
  Rescheduled: ['Assigned'],
};

const canTransition = (fromStatus, toStatus) => {
  return Boolean(allowedTransitions[fromStatus]?.includes(toStatus));
};

module.exports = { allowedTransitions, canTransition };
