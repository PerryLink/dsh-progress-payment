import path from 'node:path'
import type { Context } from '@deepseek-ai/cordis'
import { createTools } from './tools.js'
import type { ProgressBatch } from '../core/progress.js'

export const name = 'dsh-progress-payment'
export const inject = ['tools']

/** Local write root: `$DSH_PROGRESS_PAYMENT_HOME`, else `$DSH_HOME/dsh-progress-payment`. */
export function resolveBaseDir(env: NodeJS.ProcessEnv = process.env): string {
  const override = env.DSH_PROGRESS_PAYMENT_HOME?.trim()
  if (override) return override
  const dshHome = env.DSH_HOME?.trim()
  return path.join(dshHome || process.cwd(), 'dsh-progress-payment')
}

/** Session-scoped batch table; tests may inject their own Map-backed implementation. */
export function createBatchTable(): { get(key: string): ProgressBatch | undefined; put(key: string, value: ProgressBatch): void } {
  const map = new Map<string, ProgressBatch>()
  return {
    get: (key) => map.get(key),
    put: (key, value) => {
      map.set(key, value)
    },
  }
}

export { certifyProgressPaymentV2 } from '../v2-domain-ops.js'
export type {
  PaymentRuleSnapshot,
  ProgressBillingInput,
  ProgressCertificate,
} from '../v2-domain-ops.js'

export async function apply(ctx: Context): Promise<void> {
  const fiber = (ctx as { fiber?: { isDisposed?: boolean; signal?: AbortSignal } }).fiber
  if (fiber?.isDisposed || fiber?.signal?.aborted) return
  const registerTools = () => {
    const disposers = createTools({ batches: createBatchTable(), baseDir: resolveBaseDir() }).map((tool) => ctx.tools.register(tool))
    return () => {
      for (let i = disposers.length - 1; i >= 0; i -= 1) {
        if (typeof disposers[i] === 'function') disposers[i]()
      }
    }
  }
  if (typeof ctx.effect === 'function') ctx.effect(registerTools, 'dsh-progress-payment: tools')
  else registerTools()
}
