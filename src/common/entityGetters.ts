import { Address, Bytes } from '@graphprotocol/graph-ts'

import { Factory, Pool, Token } from '../../generated/schema'
import { FACTORY_ADDRESS } from './chain'
import { ADDRESS_ZERO, ZERO_BI } from './constants'

export function getFactory(): Factory {
  let factory = Factory.load(Address.fromString(FACTORY_ADDRESS))
  if (!factory) {
    factory = new Factory(Address.fromString(FACTORY_ADDRESS))
    factory.poolCount = ZERO_BI
    factory.txCount = ZERO_BI
    factory.owner = ADDRESS_ZERO
  }

  return factory
}

// Function should only be called from core when pools are gaurenteed (they are created in factory)
export function getPool(address: Bytes): Pool {
  const pool = Pool.load(address)!

  return pool
}

// Function should only be called from core when tokens are gaurenteed (they are created in factory)
export function getToken(address: Bytes): Token {
  const token = Token.load(address)!

  return token
}
