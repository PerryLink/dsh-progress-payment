export interface PaymentRuleSnapshot {
  readonly snapshotId: string;
  readonly effectiveFrom: string;
  readonly effectiveTo: string;
  readonly retentionBps: number;
  readonly advanceRecoveryBps: number;
}

export interface ProgressBillingInput {
  readonly periodId: string;
  readonly contractTotalText: string;
  readonly previousCertifiedText: string;
  readonly currentCompletedText: string;
}

export interface ProgressCertificate {
  readonly periodId: string;
  readonly grossCurrentFormatted: string;
  readonly retentionHoldbackFormatted: string;
  readonly advanceRecoveryFormatted: string;
  readonly netPayableFormatted: string;
  readonly exceedsContractCap: boolean;
}

export interface DomainResultV1<T> {
  readonly schemaVersion: 'DomainResult/v1';
  readonly domain: 'progress-payment';
  readonly pinnedSnapshotId: string;
  readonly data: T;
  readonly warnings: readonly string[];
}

function parseCents(raw: string): bigint {
  const s = raw.trim();
  const paren = s.startsWith('(') && s.endsWith(')');
  const clean = (paren ? s.slice(1, -1) : s).replace(/[,_\s¥$]/g, '');
  const neg = paren || clean.startsWith('-');
  const [w, f = ''] = clean.replace(/^[+-]/, '').split('.');
  const v = BigInt(w ?? '0') * 100n + BigInt(f.padEnd(2, '0').slice(0, 2));
  return neg ? -v : v;
}

function formatCents(v: bigint): string {
  const neg = v < 0n;
  const abs = neg ? -v : v;
  return `${neg ? '-' : ''}${(abs / 100n).toString()}.${(abs % 100n).toString().padStart(2, '0')}`;
}

export function certifyProgressPaymentV2(
  input: ProgressBillingInput,
  snapshot: PaymentRuleSnapshot,
  asOfDate: string,
): DomainResultV1<ProgressCertificate> {
  const warnings: string[] = [];
  if (asOfDate < snapshot.effectiveFrom || asOfDate > snapshot.effectiveTo) {
    warnings.push(`Payment rule snapshot ${snapshot.snapshotId} is outside effective period.`);
  }
  const contractTotal = parseCents(input.contractTotalText);
  const prev = parseCents(input.previousCertifiedText);
  const current = parseCents(input.currentCompletedText);
  const exceedsContractCap = prev + current > contractTotal;
  if (exceedsContractCap) {
    warnings.push('Cumulative certified amount exceeds total contract sum.');
  }
  const retention = (current * BigInt(snapshot.retentionBps) + 5000n) / 10000n;
  const recovery = (current * BigInt(snapshot.advanceRecoveryBps) + 5000n) / 10000n;
  const netPayable = current - retention - recovery;

  return {
    schemaVersion: 'DomainResult/v1',
    domain: 'progress-payment',
    pinnedSnapshotId: snapshot.snapshotId,
    data: {
      periodId: input.periodId,
      grossCurrentFormatted: formatCents(current),
      retentionHoldbackFormatted: formatCents(retention),
      advanceRecoveryFormatted: formatCents(recovery),
      netPayableFormatted: formatCents(netPayable),
      exceedsContractCap,
    },
    warnings,
  };
}
