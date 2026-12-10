import 'server-only';

import { systemDb } from '@/lib/db/context.server';
import { usdToMicros } from './money';

/**
 * 新用户注册体验金。
 *
 * 注册后以系统身份（SYSTEM_USER_ID，is_admin=true）调 billing_adjust_wallet 入账，
 * 金额由环境变量 SIGNUP_BONUS_USD 控制（默认 1 美元，约合 20 次解读）。
 * 幂等：账本里已有同名赠送记录就不再入账（同一用户重复触发也只送一次）。
 * 失败只记日志、不阻断注册 —— 认证流程不该因为计费写失败而失败。
 */
const BONUS_DESCRIPTION = '新用户注册体验金';
const DEFAULT_BONUS_USD = 1;

function bonusMicros(): number {
    const raw = Number(process.env.SIGNUP_BONUS_USD);
    const usd = Number.isFinite(raw) && raw > 0 && raw <= 100 ? raw : DEFAULT_BONUS_USD;
    return usdToMicros(usd);
}

/** 给刚注册的用户入账体验金；返回是否真的发放。 */
export async function grantSignupBonus(userId: string): Promise<boolean> {
    if (!userId) return false;
    const micros = bonusMicros();
    if (micros <= 0) return false;
    const db = systemDb();
    const already = await db.tx((trx) => trx
        .selectFrom('billing_ledger')
        .select('id')
        .where('user_id', '=', userId)
        .where('description', '=', BONUS_DESCRIPTION)
        .limit(1)
        .executeTakeFirst());
    if (already) return false;
    await db.rpc('billing_adjust_wallet', {
        p_user_id: userId,
        p_amount: micros,
        p_description: BONUS_DESCRIPTION,
    });
    return true;
}

/** 注册钩子用：吞掉错误，只把问题写进日志。 */
export async function grantSignupBonusQuietly(userId: string): Promise<void> {
    try {
        await grantSignupBonus(userId);
    } catch (error) {
        console.warn('[billing] signup bonus not granted:', error instanceof Error ? error.message : typeof error);
    }
}
