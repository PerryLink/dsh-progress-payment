import test from 'node:test';
import assert from 'node:assert/strict';
import { certifyProgressPaymentV2 } from '../lib/v2-domain-ops.js';

test('certifyProgressPaymentV2 computes retention, advance recovery, and cap check', () => {
  const res = certifyProgressPaymentV2(
    {
      periodId: 'P-03',
      contractTotalText: '1,000,000.00',
      previousCertifiedText: '400,000.00',
      currentCompletedText: '200,000.00',
    },
    {
      snapshotId: 'pay-2026',
      effectiveFrom: '2026-01-01',
      effectiveTo: '2026-12-31',
      retentionBps: 300,
      advanceRecoveryBps: 1000,
    },
    '2026-06-01',
  );
  assert.equal(res.schemaVersion, 'DomainResult/v1');
  assert.equal(res.data.retentionHoldbackFormatted, '6000.00');
  assert.equal(res.data.advanceRecoveryFormatted, '20000.00');
  assert.equal(res.data.netPayableFormatted, '174000.00');
  assert.equal(res.data.exceedsContractCap, false);
});
