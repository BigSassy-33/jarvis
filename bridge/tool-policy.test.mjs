import assert from 'node:assert/strict';
import test from 'node:test';
import { isTitanToolAllowed } from './tool-policy.mjs';

test('TITAN health and execution-status reads are available with writes disabled', () => {
  assert.equal(isTitanToolAllowed('titan_health', false), true);
  assert.equal(isTitanToolAllowed('titan_execution_status', false), true);
});

test('TITAN command, routing, and workforce tools require explicit write permission', () => {
  for (const name of ['titan_command', 'titan_route', 'workforce_execute', 'workforce_objective']) {
    assert.equal(isTitanToolAllowed(name, false), false, name);
    assert.equal(isTitanToolAllowed(name, true), true, name);
  }
});
