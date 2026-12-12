/**
 * 灵签：用户看到的计价单位。
 *
 * 账面仍以 micros（1e-6 美元）记账，数据库、扣费函数与流水完全不变；
 * 这里只做「展示」与「后台输入」的双向换算，因此改灵签不会影响任何已发生的数据。
 *
 * 锚定：1 美元 = 2,500 灵签（1 灵签 = 400 micros ≈ ¥0.0029，按 7.3 汇率）。
 * 选 400 是因为 1,000,000 ÷ 400 = 2,500 可整除，双向换算无精度误差。
 */
export const MICROS_PER_CREDIT = 400;
export const CREDITS_PER_USD = 1_000_000 / MICROS_PER_CREDIT;

/** 灵签整数值（向下取整，避免显示比实际多的灵签）。 */
export function microsToCredits(micros: number): number {
    return Math.floor(Math.abs(micros) / MICROS_PER_CREDIT) * (micros < 0 ? -1 : 1);
}

/** 灵签换回 micros，用于后台把「填的灵签」落到账本。 */
export function creditsToMicros(credits: number): number {
    return Math.round(credits * MICROS_PER_CREDIT);
}

const CREDIT_AMOUNT = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

/** `3,390 灵签`；`precise` 用于单次消耗这类可能不足 1 灵签的场景，保留最多两位小数。 */
export function formatCredits(micros: number, options?: { precise?: boolean; signed?: boolean }): string {
    const negative = micros < 0;
    const sign = negative ? '-' : options?.signed && micros > 0 ? '+' : '';
    const credits = Math.abs(micros) / MICROS_PER_CREDIT;
    if (options?.precise) {
        const shown = credits < 0.01 && credits > 0 ? 0.01 : credits;
        const rounded = Math.round(shown * 100) / 100;
        return `${sign}${CREDIT_AMOUNT.format(rounded)} 灵签`;
    }
    return `${sign}${CREDIT_AMOUNT.format(Math.floor(credits))} 灵签`;
}

/** 后台模型单价：`每百万 50,000 灵签`，或 `免费`。 */
export function formatCreditPrice(microsPerMillion: number): string {
    return CREDIT_AMOUNT.format(Math.round(microsPerMillion / MICROS_PER_CREDIT));
}

/** 售价按人民币显示：`¥9.9`（去掉多余的 0）。美元定价的按后台汇率折算。 */
export function formatCny(usd: number, cnyPerUsd: number): string {
    const cny = Math.round(usd * cnyPerUsd * 100) / 100;
    return `¥${Number.isInteger(cny) ? cny : cny.toFixed(2).replace(/0$/, '')}`;
}
