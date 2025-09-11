import { BigDecimal, BigInt } from "@graphprotocol/graph-ts";

import { Factory, Pool, Swap, Token } from "../../generated/schema";
import { Swap as SwapEvent } from "../../generated/templates/Pool/Pool";
import { FACTORY_ADDRESS } from "../common/chain";
import { ONE_BI, ZERO_BD } from "../common/constants";
import { convertTokenToDecimal } from "../common/utils";
import {
  updatePoolDayData,
  updatePoolHourData,
  updateTokenDayData,
  updateTokenHourData,
  updateUniswapDayData,
} from "./intervalUpdates";
import { loadTransaction } from "./utils";

export function handleSwap(event: SwapEvent): void {
  const factoryAddress = FACTORY_ADDRESS;

  const factory = Factory.load(factoryAddress)!;
  const pool = Pool.load(event.address)!;

  const token0 = Token.load(pool.token0);
  const token1 = Token.load(pool.token1);

  if (token0 && token1) {
    // amounts - 0/1 are token deltas: can be positive or negative
    const amount0 = convertTokenToDecimal(
      event.params.amount0,
      token0.decimals
    );
    const amount1 = convertTokenToDecimal(
      event.params.amount1,
      token1.decimals
    );

    // need absolute amounts for volume
    let amount0Abs = amount0;
    if (amount0.lt(ZERO_BD)) {
      amount0Abs = amount0.times(BigDecimal.fromString("-1"));
    }
    let amount1Abs = amount1;
    if (amount1.lt(ZERO_BD)) {
      amount1Abs = amount1.times(BigDecimal.fromString("-1"));
    }

    // global updates
    factory.txCount = factory.txCount.plus(ONE_BI);

    // pool volume
    pool.volumeToken0 = pool.volumeToken0.plus(amount0Abs);
    pool.volumeToken1 = pool.volumeToken1.plus(amount1Abs);
    pool.txCount = pool.txCount.plus(ONE_BI);

    // Update the pool with the new active liquidity, price, and tick.
    pool.liquidity = event.params.liquidity;
    pool.tick = BigInt.fromI32(event.params.tick as i32);
    pool.sqrtPrice = event.params.sqrtPriceX96;
    pool.totalValueLockedToken0 = pool.totalValueLockedToken0.plus(amount0);
    pool.totalValueLockedToken1 = pool.totalValueLockedToken1.plus(amount1);

    // update token0 data
    token0.volume = token0.volume.plus(amount0Abs);
    token0.totalValueLocked = token0.totalValueLocked.plus(amount0);
    token0.txCount = token0.txCount.plus(ONE_BI);

    // update token1 data
    token1.volume = token1.volume.plus(amount1Abs);
    token1.totalValueLocked = token1.totalValueLocked.plus(amount1);
    token1.txCount = token1.txCount.plus(ONE_BI);

    // create Swap event
    const transaction = loadTransaction(event);
    const swap = new Swap(transaction.id + "-" + event.logIndex.toString());
    swap.transaction = transaction.id;
    swap.timestamp = transaction.timestamp;
    swap.pool = pool.id;
    swap.token0 = pool.token0;
    swap.token1 = pool.token1;
    swap.sender = event.params.sender;
    swap.origin = event.transaction.from;
    swap.recipient = event.params.recipient;
    swap.amount0 = amount0;
    swap.amount1 = amount1;
    swap.tick = BigInt.fromI32(event.params.tick as i32);
    swap.sqrtPriceX96 = event.params.sqrtPriceX96;
    swap.logIndex = event.logIndex;

    // interval data
    const uniswapDayData = updateUniswapDayData(event, factoryAddress);
    const poolDayData = updatePoolDayData(event);
    const poolHourData = updatePoolHourData(event);
    const token0DayData = updateTokenDayData(token0 as Token, event);
    const token1DayData = updateTokenDayData(token1 as Token, event);
    const token0HourData = updateTokenHourData(token0 as Token, event);
    const token1HourData = updateTokenHourData(token1 as Token, event);

    poolDayData.volumeToken0 = poolDayData.volumeToken0.plus(amount0Abs);
    poolDayData.volumeToken1 = poolDayData.volumeToken1.plus(amount1Abs);

    poolHourData.volumeToken0 = poolHourData.volumeToken0.plus(amount0Abs);
    poolHourData.volumeToken1 = poolHourData.volumeToken1.plus(amount1Abs);

    token0DayData.volume = token0DayData.volume.plus(amount0Abs);

    token0HourData.volume = token0HourData.volume.plus(amount0Abs);

    token1DayData.volume = token1DayData.volume.plus(amount1Abs);

    token1HourData.volume = token1HourData.volume.plus(amount1Abs);

    swap.save();
    token0DayData.save();
    token1DayData.save();
    uniswapDayData.save();
    poolDayData.save();
    poolHourData.save();
    token0HourData.save();
    token1HourData.save();
    poolHourData.save();
    factory.save();
    pool.save();
    token0.save();
    token1.save();
  }
}
