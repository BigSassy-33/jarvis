import assert from 'node:assert/strict'
import test from 'node:test'
import { configuration, request, sosRequest } from './titan.mjs'

test('TITAN configuration rejects missing credentials', () => {
  assert.equal(configuration({ NODE_ENV: 'production' }).ok, false)
})

test('TITAN production configuration requires HTTPS', () => {
  assert.equal(configuration({
    NODE_ENV: 'production',
    TITAN_API_URL: 'http://titan.example.com',
    TITAN_OWNER_API_TOKEN: 'secret',
    TITAN_OWNER_STORE_ID: 'store-1',
  }).ok, false)
})

test('TITAN request sends private owner headers and JSON response', async () => {
  const originalFetch = globalThis.fetch
  globalThis.fetch = async (url, init) => {
    assert.equal(url, 'https://titan.example.com/health')
    assert.equal(init.headers.authorization, 'Bearer secret')
    assert.equal(init.headers['x-titan-store-id'], 'store-1')
    assert.equal(init.headers['content-type'], 'application/json')
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    })
  }

  try {
    const result = await request('/health', {
      headers: { 'content-type': 'application/json' },
    }, {
      NODE_ENV: 'production',
      TITAN_API_URL: 'https://titan.example.com',
      TITAN_OWNER_API_TOKEN: 'secret',
      TITAN_OWNER_STORE_ID: 'store-1',
    })
    assert.equal(result.ok, true)
    assert.equal(result.status, 200)
    assert.deepEqual(result.body, { ok: true })
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('TITAN mission-control source uses an accepted application source', async () => {
  const source = (await import('node:fs/promises')).readFile
  const content = await source(new URL('./titan.mjs', import.meta.url), 'utf8')
  assert.match(content, /source: 'app_intent'/)
})

test('TITAN execution status uses the authenticated execution endpoint', async () => {
  const source = (await import('node:fs/promises')).readFile
  const content = await source(new URL('./titan.mjs', import.meta.url), 'utf8')
  assert.match(content, /titan_execution_status/)
  assert.match(content, /agent-executions.*encodeURIComponent\(executionId\)/s)
  assert.match(content, /Retrieve the status of a TITAN execution/)
})


test('TITAN.SOS cross-head adapter requires the canonical authenticated configuration', async () => {
  const result = await sosRequest('Research market demand', 'sos-idem-missing', {
    NODE_ENV: 'production',
    TITAN_API_URL: 'https://titan.example.com',
  })
  assert.equal(result.state, 'interface-required')
})

test('TITAN.SOS adapter sends the canonical contract and preserves the accepted request state', async () => {
  const originalFetch = globalThis.fetch
  let captured
  globalThis.fetch = async (url, init) => {
    captured = { url, init }
    return new Response(JSON.stringify({
      state: 'accepted',
      request: { id: 'sos-request-1', status: 'accepted', approvalRequired: false },
      replayed: false,
      correlationId: 'sos-correlation-1',
    }), { status: 202, headers: { 'content-type': 'application/json' } })
  }

  const token = 's'.repeat(40)
  try {
    const result = await sosRequest('Research market demand', 'sos-idem-1', {
      NODE_ENV: 'production',
      TITAN_API_URL: 'https://titan.example.com/',
      TITAN_SOS_CROSS_HEAD_TOKEN: token,
      TITAN_SOS_CROSS_HEAD_ORGANIZATION_ID: 'org-1',
      TITAN_SOS_API_TIMEOUT_MS: '1000',
    })
    assert.equal(captured.url, 'https://titan.example.com/v1/cross-head/requests')
    const headers = new Headers(captured.init.headers)
    assert.equal(headers.get('authorization'), `Bearer ${token}`)
    assert.equal(headers.get('x-titan-source-head'), 'jarvis')
    assert.equal(headers.get('x-titan-target-head'), 'titan_sos')
    assert.equal(headers.get('idempotency-key'), 'sos-idem-1')
    const payload = JSON.parse(captured.init.body)
    assert.equal(payload.organizationId, 'org-1')
    assert.equal(payload.sourceHead, 'jarvis')
    assert.equal(payload.targetHead, 'titan_sos')
    assert.equal(payload.capability, 'sos:research')
    assert.equal(payload.idempotencyKey, 'sos-idem-1')
    assert.equal(result.state, 'accepted')
    assert.equal(result.requestId, 'sos-request-1')
    assert.equal(result.approvalRequired, false)
    assert.equal(result.replayed, false)
    assert.equal(result.correlationId, 'sos-correlation-1')
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('TITAN.SOS production requests remain approval-gated', async () => {
  const originalFetch = globalThis.fetch
  let payload
  globalThis.fetch = async (_url, init) => {
    payload = JSON.parse(init.body)
    return new Response(JSON.stringify({
      state: 'approval_required',
      request: { id: 'sos-request-2', status: 'approval_required', approvalRequired: true },
      replayed: false,
      correlationId: 'sos-correlation-2',
    }), { status: 202, headers: { 'content-type': 'application/json' } })
  }

  try {
    const result = await sosRequest('Publish this product to production', 'sos-idem-2', {
      NODE_ENV: 'production',
      TITAN_API_URL: 'https://titan.example.com',
      TITAN_SOS_CROSS_HEAD_TOKEN: 'p'.repeat(40),
      TITAN_SOS_CROSS_HEAD_ORGANIZATION_ID: 'org-1',
    })
    assert.equal(payload.capability, 'sos:request_production')
    assert.equal(result.state, 'approval_required')
    assert.equal(result.approvalRequired, true)
    assert.equal(result.requestId, 'sos-request-2')
  } finally {
    globalThis.fetch = originalFetch
  }
})

