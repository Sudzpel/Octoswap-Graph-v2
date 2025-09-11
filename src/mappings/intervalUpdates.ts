import { Address, ethereum } from "@graphprotocol/graph-ts";

import {
  Factory,
  Pool,
  PoolDayData,
  PoolHourData,
  Token,
  TokenDayData,
  TokenHourData,
  UniswapDayData,
} from "../../generated/schema";
import { ONE_BI, ZERO_BD, ZERO_BI } from "../common/constants";

/**
 * Tracks global aggregate data over daily windows
 * @param event
 */
export function updateUniswapDayData(
  event: ethereum.Event,
  factoryAddress: string
): UniswapDayData {
  const uniswap = Factory.load(factoryAddress)!;
  const timestamp = event.block.timestamp.toI32();
  const dayID = timestamp / 86400; // rounded
  const dayStartTimestamp = dayID * 86400;
  let uniswapDayData = UniswapDayData.load(dayID.toString());
  if (uniswapDayData === null) {
    uniswapDayData = new UniswapDayData(dayID.toString());
    uniswapDayData.date = dayStartTimestamp;
    uniswapDayData.feesUSD = ZERO_BD;
  }
  uniswapDayData.txCount = uniswap.txCount;
  uniswapDayData.save();
  return uniswapDayData as UniswapDayData;
}

export function updatePoolDayData(event: ethereum.Event): PoolDayData {
  const timestamp = event.block.timestamp.toI32();
  const dayID = timestamp / 86400;
  const dayStartTimestamp = dayID * 86400;
  const dayPoolID = event.address
    .toHexString()
    .concat("-")
    .concat(dayID.toString());

  const pool = Pool.load(event.address)!;
  let poolDayData = PoolDayData.load(dayPoolID);
  if (poolDayData === null) {
    poolDayData = new PoolDayData(dayPoolID);
    poolDayData.date = dayStartTimestamp;
    poolDayData.pool = pool.id;
    // things that dont get initialized always
    poolDayData.volumeToken0 = ZERO_BD;
    poolDayData.volumeToken1 = ZERO_BD;
    poolDayData.txCount = ZERO_BI;
  }

  poolDayData.liquidity = pool.liquidity;
  poolDayData.sqrtPrice = pool.sqrtPrice;
  poolDayData.token0Price = pool.token0Price;
  poolDayData.token1Price = pool.token1Price;
  poolDayData.tick = pool.tick;
  poolDayData.txCount = poolDayData.txCount.plus(ONE_BI);
  poolDayData.save();

  return poolDayData as PoolDayData;
}

export function updatePoolHourData(event: ethereum.Event): PoolHourData {
  const timestamp = event.block.timestamp.toI32();
  const hourIndex = timestamp / 3600; // get unique hour within unix history
  const hourStartUnix = hourIndex * 3600; // want the rounded effect
  const hourPoolID = event.address
    .toHexString()
    .concat("-")
    .concat(hourIndex.toString());
  const pool = Pool.load(event.address)!;
  let poolHourData = PoolHourData.load(hourPoolID);
  if (poolHourData === null) {
    poolHourData = new PoolHourData(hourPoolID);
    poolHourData.periodStartUnix = hourStartUnix;
    poolHourData.pool = pool.id;
    // things that dont get initialized always
    poolHourData.volumeToken0 = ZERO_BD;
    poolHourData.volumeToken1 = ZERO_BD;
    poolHourData.txCount = ZERO_BI;
  }

  poolHourData.liquidity = pool.liquidity;
  poolHourData.sqrtPrice = pool.sqrtPrice;
  poolHourData.token0Price = pool.token0Price;
  poolHourData.token1Price = pool.token1Price;
  poolHourData.tick = pool.tick;
  poolHourData.txCount = poolHourData.txCount.plus(ONE_BI);
  poolHourData.save();

  // test
  return poolHourData as PoolHourData;
}

export function updateTokenDayData(
  token: Token,
  event: ethereum.Event
): TokenDayData {
  const timestamp = event.block.timestamp.toI32();
  const dayID = timestamp / 86400;
  const dayStartTimestamp = dayID * 86400;
  const tokenDayID = Address.fromBytes(token.id)
    .toHexString()
    .concat("-")
    .concat(dayID.toString());

  let tokenDayData = TokenDayData.load(tokenDayID);
  if (tokenDayData === null) {
    tokenDayData = new TokenDayData(tokenDayID);
    tokenDayData.date = dayStartTimestamp;
    tokenDayData.token = token.id;
    tokenDayData.volume = ZERO_BD;
  }

  tokenDayData.totalValueLocked = token.totalValueLocked;
  tokenDayData.save();

  return tokenDayData as TokenDayData;
}

export function updateTokenHourData(
  token: Token,
  event: ethereum.Event
): TokenHourData {
  const timestamp = event.block.timestamp.toI32();
  const hourIndex = timestamp / 3600; // get unique hour within unix history
  const hourStartUnix = hourIndex * 3600; // want the rounded effect
  const tokenHourID = Address.fromBytes(token.id)
    .toHexString()
    .concat("-")
    .concat(hourIndex.toString());
  let tokenHourData = TokenHourData.load(tokenHourID);

  if (tokenHourData === null) {
    tokenHourData = new TokenHourData(tokenHourID);
    tokenHourData.periodStartUnix = hourStartUnix;
    tokenHourData.token = token.id;
    tokenHourData.volume = ZERO_BD;
  }

  tokenHourData.totalValueLocked = token.totalValueLocked;
  tokenHourData.save();

  return tokenHourData as TokenHourData;
}
