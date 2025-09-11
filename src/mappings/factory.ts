import { BigInt } from "@graphprotocol/graph-ts";

import { PoolCreated } from "../../generated/Factory/Factory";
import { Factory } from "../../generated/schema";
import { Pool, Token } from "../../generated/schema";
import { Pool as PoolTemplate } from "../../generated/templates";
import { FACTORY_ADDRESS, SKIP_POOLS, WHITELIST_TOKENS } from "../common/chain";
import { ADDRESS_ZERO, ONE_BI, ZERO_BD, ZERO_BI } from "./../common/constants";

export function handlePoolCreated(event: PoolCreated): void {
  const factoryAddress = FACTORY_ADDRESS;
  const whitelistTokens = WHITELIST_TOKENS;
  const poolsToSkip = SKIP_POOLS;

  // temp fix
  if (poolsToSkip.includes(event.params.pool.toHexString())) {
    return;
  }

  // load factory
  let factory = Factory.load(factoryAddress);
  if (factory === null) {
    factory = new Factory(factoryAddress);
    factory.poolCount = ZERO_BI;
    factory.txCount = ZERO_BI;
    factory.owner = ADDRESS_ZERO;
  }

  factory.poolCount = factory.poolCount.plus(ONE_BI);

  const pool = new Pool(event.params.pool) as Pool;
  let token0 = Token.load(event.params.token0);
  let token1 = Token.load(event.params.token1);

  // fetch info if null
  if (token0 === null) {
    token0 = new Token(event.params.token0);
    token0.symbol = "";
    token0.name = "";
    token0.totalSupply = BigInt.zero();

    token0.decimals = ZERO_BI;
    token0.volume = ZERO_BD;
    token0.totalValueLocked = ZERO_BD;
    token0.txCount = ZERO_BI;
    token0.poolCount = ZERO_BI;
  }

  if (token1 === null) {
    token1 = new Token(event.params.token1);
    token1.symbol = "";
    token1.name = "";
    token1.totalSupply = BigInt.zero();

    token1.decimals = ZERO_BI;
    token1.volume = ZERO_BD;
    token1.totalValueLocked = ZERO_BD;
    token1.txCount = ZERO_BI;
    token1.poolCount = ZERO_BI;
  }

  pool.token0 = token0.id;
  pool.token1 = token1.id;
  pool.feeTier = BigInt.fromI32(event.params.fee);
  pool.createdAtTimestamp = event.block.timestamp;
  pool.createdAtBlockNumber = event.block.number;
  pool.liquidityProviderCount = ZERO_BI;
  pool.txCount = ZERO_BI;
  pool.liquidity = ZERO_BI;
  pool.sqrtPrice = ZERO_BI;
  pool.token0Price = ZERO_BD;
  pool.token1Price = ZERO_BD;
  pool.observationIndex = ZERO_BI;
  pool.totalValueLockedToken0 = ZERO_BD;
  pool.totalValueLockedToken1 = ZERO_BD;
  pool.volumeToken0 = ZERO_BD;
  pool.volumeToken1 = ZERO_BD;

  pool.collectedFeesToken0 = ZERO_BD;
  pool.collectedFeesToken1 = ZERO_BD;

  pool.save();
  // create the tracked contract based on the template
  PoolTemplate.create(event.params.pool);
  token0.save();
  token1.save();
  factory.save();
}
