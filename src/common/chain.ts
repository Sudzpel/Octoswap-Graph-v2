import { Address, BigInt } from "@graphprotocol/graph-ts";

export const FACTORY_ADDRESS = "0x961235a9020B05C44DF1026D956D1F4D78014276";

export const ROLL_DELETE_HOUR = 768;
export const ROLL_DELETE_MINUTE = 1680;

export const ROLL_DELETE_HOUR_LIMITER = BigInt.fromI32(500);
export const ROLL_DELETE_MINUTE_LIMITER = BigInt.fromI32(1000);

// token where amounts should contribute to tracked volume and liquidity
// usually tokens that many tokens are paired with s
export const WHITELIST_TOKENS: string[] = [
  "0x760AfE86e5de5fa0Ee542fc7B7B713e1c5425701", // WMON
  "0xB5a30b0FDc5EA94A52fDc42e3E9760Cb8449Fb37", // WETH
  "0xf817257fed379853cDe0fa4F97AB987181B1E5Ea", // USDC
  "0x88b8E2161DEDC77EF4ab7585569D2415a1C1055D", // USDT
];

export const STABLE_COINS: string[] = [
  "0xf817257fed379853cDe0fa4F97AB987181B1E5Ea", // USDC
  "0x88b8E2161DEDC77EF4ab7585569D2415a1C1055D", // USDT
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
