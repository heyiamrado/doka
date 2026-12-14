import { parseMoney } from '@/domain/money';

export type ReceiptGuess = { amount?: number; currency?: string; title?: string };

const tokens: [RegExp, string][] = [
  [/US\$|USD|\$/i, 'USD'],
  [/KHR|៛|riels?\b/i, 'KHR'],
  [/THB|฿|baht/i, 'THB'],
  [/EUR|€/i, 'EUR'],
  [/JPY|¥|yen/i, 'JPY'],
  [/KRW|₩|won\b/i, 'KRW'],
];
const number = String.raw`[-+]?\d[\d,\s]*(?:\.\d{1,2})?`;
const keyword = /amount|total|paid|payment|transfer|debit|sent/i;
const payee =
  /^(?:paid to|transferred to|transfer to|sent to|to account|to|merchant|receiver|recipient|beneficiary|payee)\b\s*[:\-]?\s*(.*)$/i;

type Hit = { amount: number; currency: string; score: number };

const hitsIn = (line: string, near: string): Hit[] =>
  tokens.flatMap(([token, currency]) => {
    const source = token.source;
    const after = new RegExp(`(?:${source})\\s*(${number})`, 'i').exec(line);
    const before = new RegExp(`(${number})\\s*(?:${source})`, 'i').exec(line);
    const raw = (after ?? before)?.[1];
    if (!raw) return [];
    const amount = parseMoney(raw.replace(/[\s,+-]/g, ''), currency);
    if (!amount) return [];
    const score = (keyword.test(near) ? 2 : 0) + (raw.trim().startsWith('-') ? 1 : 0);
    return [{ amount, currency, score }];
  });

const titleIn = (lines: string[]) => {
  for (const [index, line] of lines.entries()) {
    const match = payee.exec(line);
    if (!match) continue;
    const name = match[1]?.trim() || lines[index + 1]?.trim();
    if (name && !/\d{4,}/.test(name)) return name;
  }
  return undefined;
};

export function readReceipt(blocks: string[]): ReceiptGuess {
  const lines = blocks
    .flatMap((block) => block.split('\n'))
    .map((line) => line.trim())
    .filter(Boolean);
  const hits = lines.flatMap((line, index) => hitsIn(line, [lines[index - 1] ?? '', line].join(' ')));
  const best = hits.reduce<Hit | undefined>(
    (top, hit) => (!top || hit.score > top.score ? hit : top),
    undefined,
  );
  return { amount: best?.amount, currency: best?.currency, title: titleIn(lines) };
}
