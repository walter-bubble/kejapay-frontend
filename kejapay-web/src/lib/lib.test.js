import { describe, it, expect, vi, beforeEach } from 'vitest'
import { api, login, ApiError, token } from './api.js'
import { toMsisdn, kes } from './format.js'

const store = {}
beforeEach(() => {
  Object.keys(store).forEach((k) => delete store[k])
  vi.stubGlobal('localStorage', {
    getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v }, removeItem: (k) => { delete store[k] },
  })
})
const reply = (status, body) => vi.stubGlobal('fetch', vi.fn(async () => ({ ok: status < 400, status, json: async () => body })))

describe('format', () => {
  it('normalises Kenyan phone numbers', () => {
    expect(toMsisdn('0712 345 678')).toBe('254712345678')
    expect(toMsisdn('+254712345678')).toBe('254712345678')
    expect(toMsisdn('254112345678')).toBe('254112345678')
  })
  it('formats shillings', () => expect(kes(12500)).toMatch(/12,500/))
})

describe('api client', () => {
  it('unwraps data from the ApiResponse envelope', async () => {
    reply(200, { success: true, data: [1, 2] })
    expect(await api('/x')).toEqual([1, 2])
  })
  it('exposes validation errors as fields and business errors as errorCode', async () => {
    reply(400, { message: 'Invalid', data: { fullName: 'Too long' } })
    await expect(api('/x')).rejects.toMatchObject({ status: 400, fields: { fullName: 'Too long' } })
    reply(409, { message: 'Taken', data: { errorCode: 'ERR_EMAIL_EXISTS' } })
    const e = await api('/x').catch((err) => err)
    expect(e).toBeInstanceOf(ApiError)
    expect(e.errorCode).toBe('ERR_EMAIL_EXISTS')
  })
  it('stores the token on login and clears it after a 401', async () => {
    reply(200, { accessToken: 'abc', tokenType: 'Bearer', expiresIn: 3600 })
    await login('a@b.co', 'pw')
    expect(token.get()).toBe('abc')
    reply(401, { message: 'Expired', data: { errorCode: 'ERR_TOKEN_EXPIRED' } })
    await api('/x').catch(() => {})
    expect(token.get()).toBeNull()
  })
})
