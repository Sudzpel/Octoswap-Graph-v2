import { Address, BigInt } from "@graphprotocol/graph-ts";

export const FACTORY_ADDRESS = "0x30Db57A29ACf3641dfc3885AF2e5f1F5A408D9CB";

export const ROLL_DELETE_HOUR = 768;
export const ROLL_DELETE_MINUTE = 1680;

export const ROLL_DELETE_HOUR_LIMITER = BigInt.fromI32(500);
export const ROLL_DELETE_MINUTE_LIMITER = BigInt.fromI32(1000);

// token where amounts should contribute to tracked volume and liquidity
// usually tokens that many tokens are paired with s
export const WHITELIST_TOKENS: string[] = [
  "0x3bd359C1119dA7Da1D913D1C4D2B7c461115433A", // WMON
  "0x754704Bc059F8C67012fEd69BC8A327a5aafb603", // USDC
];

export const STABLE_COINS: string[] = [
  "0x754704Bc059F8C67012fEd69BC8A327a5aafb603", // USDC
];

export const SKIP_POOLS: string[] = [];

export const POOL_MAPINGS: Array<Address[]> = [];

export class TokenDefinition {
  address: Address;
  symbol: string;
  name: string;
  decimals: BigInt;
}

export const STATIC_TOKEN_DEFINITIONS: TokenDefinition[] = [];
