const assert = require('assert');
const { canTransition } = require('../services/orderWorkflow');

describe('order workflow', () => {
  it('allows valid transitions and blocks invalid ones', () => {
    assert.strictEqual(canTransition('Created', 'Assigned'), true);
    assert.strictEqual(canTransition('Assigned', 'Delivered'), false);
    assert.strictEqual(canTransition('Rescheduled', 'Assigned'), true);
  });
});
