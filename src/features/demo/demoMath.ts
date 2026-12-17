import type {DemoOrderType, MarketQuote, PendingDemoOrder, VirtualDemoPosition} from '../../types/market';

export function getSymbolContractMultiplier(symbol: string): number {
  const s = symbol.toUpperCase();
  if (s === 'XAUUSD') return 100;
  if (s === 'XAGUSD') return 500;
  if (s.includes('BTC') || s.includes('ETH') || s.includes('SOL') || s.includes('BNB') || s.includes('XRP')) {
    return 1;
  }
  if (s.endsWith('JPY')) return 700;
  return 100000;
}

export function computeRequiredMargin(
  symbol: string,
  lotSize: number,
  price: number
): number {
  const s = symbol.toUpperCase();
  const safeLot = Math.max(0.01, lotSize);
  const safePrice = Math.max(0.0001, price);

  let raw = 0;
  if (s === 'XAUUSD') {
    raw = (safeLot * 100 * safePrice) / 100;
  } else if (s === 'XAGUSD') {
    raw = (safeLot * 500 * safePrice) / 50;
  } else if (s.includes('BTC') || s.includes('ETH') || s.includes('SOL') || s.includes('BNB') || s.includes('XRP')) {
    raw = (safeLot * safePrice) / 20;
  } else if (s.endsWith('JPY')) {
    raw = safeLot * 1000;
  } else {
    raw = (safeLot * 100000 * safePrice) / 100;
  }
  return Number(Math.max(5, raw).toFixed(2));
}

export function computeEstimatedPnL(
  symbol: string,
  direction: 'BUY' | 'SELL',
  entryPrice: number,
  targetPrice: number,
  lotSize: number
): number {
  const diff = direction === 'BUY' ? targetPrice - entryPrice : entryPrice - targetPrice;
  const mult = getSymbolContractMultiplier(symbol);
  return Number((diff * lotSize * mult).toFixed(2));
}

export function computeLivePnL(
  pos: VirtualDemoPosition,
  currentPrice: number | undefined
): number {
  if (pos.status === 'closed') return pos.virtualPnL;
  if (currentPrice === undefined) return 0;
  return computeEstimatedPnL(pos.symbol, pos.direction, pos.entryPrice, currentPrice, pos.lotSize);
}

export interface DemoAccountMetrics {
  balance: number;
  equity: number;
  usedMargin: number;
  freeMargin: number;
  floatingPnL: number;
  closedPnL: number;
  openCount: number;
  pendingCount: number;
  closedCount: number;
  winRate: number;
}

export function computeDemoAccountMetrics(
  balance: number,
  positions: VirtualDemoPosition[],
  pendingOrders: PendingDemoOrder[],
  quotes: MarketQuote[]
): DemoAccountMetrics {
  const quoteMap = new Map(quotes.map((q) => [q.symbol, q]));
  const openPositions = positions.filter((p) => p.status === 'open');
  const closedPositions = positions.filter((p) => p.status === 'closed');

  const floatingPnL = Number(
    openPositions
      .reduce((sum, p) => {
        const q = quoteMap.get(p.symbol);
        const exitRef =
          q !== undefined ? (p.direction === 'BUY' ? q.bid : q.ask) : p.entryPrice;
        return sum + computeLivePnL(p, exitRef);
      }, 0)
      .toFixed(2)
  );

  const usedMargin = Number(
    openPositions
      .reduce(
        (sum, p) =>
          sum + (p.usedMargin ?? computeRequiredMargin(p.symbol, p.lotSize, p.entryPrice)),
        0
      )
      .toFixed(2)
  );

  const closedPnL = Number(
    closedPositions.reduce((sum, p) => sum + p.virtualPnL, 0).toFixed(2)
  );

  const equity = Number((balance + floatingPnL).toFixed(2));
  const freeMargin = Number(Math.max(0, equity - usedMargin).toFixed(2));
  const wins = closedPositions.filter((p) => p.virtualPnL > 0).length;
  const winRate =
    closedPositions.length > 0
      ? Number(((wins / closedPositions.length) * 100).toFixed(1))
      : 0;

  return {
    balance: Number(balance.toFixed(2)),
    equity,
    usedMargin,
    freeMargin,
    floatingPnL,
    closedPnL,
    openCount: openPositions.length,
    pendingCount: pendingOrders.length,
    closedCount: closedPositions.length,
    winRate,
  };
}

export function getDirectionForOrderType(
  orderType: DemoOrderType,
  fallbackDir: 'BUY' | 'SELL'
): 'BUY' | 'SELL' {
  if (orderType === 'buy_limit' || orderType === 'buy_stop') return 'BUY';
  if (orderType === 'sell_limit' || orderType === 'sell_stop') return 'SELL';
  return fallbackDir;
}

export interface PositionStats {
  lotSize: number;
  riskAmount: number;
  potentialProfit: number;
  riskReward: number;
  slDistancePrice: number;
  tpDistancePrice: number;
  slDistancePercent: number;
  tpDistancePercent: number;
  slDistanceDisplay: number;
  tpDistanceDisplay: number;
  distanceUnit: 'pips' | 'pts';
}

export function computePositionStats(
  symbol: string,
  direction: 'BUY' | 'SELL',
  entryPrice: number,
  stopLoss: number,
  takeProfit: number,
  lotSize = 0.1
): PositionStats {
  const safeLot = Math.max(0.01, lotSize);
  const safeEntry = Math.max(1e-6, entryPrice);
  const s = symbol.toUpperCase();

  const slDistancePrice = Math.abs(entryPrice - stopLoss);
  const tpDistancePrice = Math.abs(takeProfit - entryPrice);
  const slDistancePercent = Number(((slDistancePrice / safeEntry) * 100).toFixed(2));
  const tpDistancePercent = Number(((tpDistancePrice / safeEntry) * 100).toFixed(2));

  const isBullionOrCrypto =
    s === 'XAUUSD' ||
    s === 'XAGUSD' ||
    s.includes('BTC') ||
    s.includes('ETH') ||
    s.includes('SOL') ||
    s.includes('BNB') ||
    s.includes('XRP');

  let pipMult = 1;
  let distanceUnit: 'pips' | 'pts' = 'pts';
  if (!isBullionOrCrypto) {
    distanceUnit = 'pips';
    pipMult = s.endsWith('JPY') ? 100 : 10000;
  }

  const slDistanceDisplay = Number((slDistancePrice * pipMult).toFixed(1));
  const tpDistanceDisplay = Number((tpDistancePrice * pipMult).toFixed(1));

  const slRawPnL = computeEstimatedPnL(symbol, direction, entryPrice, stopLoss, safeLot);
  const tpRawPnL = computeEstimatedPnL(symbol, direction, entryPrice, takeProfit, safeLot);
  const riskAmount = Number(Math.abs(slRawPnL).toFixed(2));
  const potentialProfit = Number(Math.abs(tpRawPnL).toFixed(2));
  const riskReward =
    slDistancePrice > 0 ? Number((tpDistancePrice / slDistancePrice).toFixed(2)) : 0;

  return {
    lotSize: Number(safeLot.toFixed(2)),
    riskAmount,
    potentialProfit,
    riskReward,
    slDistancePrice,
    tpDistancePrice,
    slDistancePercent,
    tpDistancePercent,
    slDistanceDisplay,
    tpDistanceDisplay,
    distanceUnit,
  };
}
