const assert = require('assert');
const path = require('path');

async function runWorkerTests() {
  console.log('Testing Cloudflare Worker API Bridge & Assets Routing...');

  // Import ES module worker.js dynamically
  const workerModule = await import('../../worker.js');
  const worker = workerModule.default;

  // 1. OPTIONS preflight
  {
    const req = new Request('https://bangladesh.organic-store.workers.dev/api/orders', {
      method: 'OPTIONS',
      headers: { Origin: 'https://bangladesh.organic-store.workers.dev' }
    });
    const res = await worker.fetch(req, {});
    assert.strictEqual(res.status, 204, 'OPTIONS should return 204');
    assert.strictEqual(res.headers.get('Access-Control-Allow-Methods'), 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    console.log('  ✓ OPTIONS preflight passed');
  }

  // 2. /api/orders POST when BACKEND_ORIGIN is not configured (uses built-in API)
  {
    const req = new Request('https://bangladesh.organic-store.workers.dev/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: [] })
    });
    const res = await worker.fetch(req, {});
    assert.strictEqual(res.status, 400, 'Empty items on built-in /api/orders should return 400');
    const json = await res.json();
    assert.strictEqual(json.success, false);
    console.log('  ✓ POST /api/orders without BACKEND_ORIGIN handled by built-in API (400 on empty cart)');
  }

  // 3. /api without trailing slash
  {
    const req = new Request('https://bangladesh.organic-store.workers.dev/api', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({})
    });
    const res = await worker.fetch(req, {});
    assert.strictEqual(res.status, 404, '/api should be caught by API router');
    console.log('  ✓ /api without trailing slash handled by API router');
  }

  // 4. /health endpoint
  {
    const req = new Request('https://bangladesh.organic-store.workers.dev/health', {
      method: 'GET'
    });
    const res = await worker.fetch(req, {});
    assert.strictEqual(res.status, 200, 'Health endpoint returns 200 from built-in API');
    const json = await res.json();
    assert.strictEqual(json.status, 'ok');
    console.log('  ✓ /health returns 200 ok');
  }

  // 5. Proxying with mock backend
  {
    let proxyCalled = false;
    let proxyHostReceived = '';
    let proxyBodyReceived = '';

    const originalFetch = global.fetch;
    global.fetch = async (request) => {
      proxyCalled = true;
      proxyHostReceived = request.headers.get('host');
      proxyBodyReceived = await request.text();
      return new Response(JSON.stringify({ success: true, orderId: 'ORD-99999' }), {
        status: 201,
        headers: { 'Content-Type': 'application/json' }
      });
    };

    try {
      const payload = JSON.stringify({ test: 'order_payload_123' });
      const req = new Request('https://bangladesh.organic-store.workers.dev/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Host: 'bangladesh.organic-store.workers.dev'
        },
        body: payload
      });

      const res = await worker.fetch(req, { BACKEND_ORIGIN: 'http://127.0.0.1:5000' });
      assert.strictEqual(proxyCalled, true, 'Upstream fetch should be called');
      assert.strictEqual(res.status, 201, 'Proxied response should return 201');
      assert.strictEqual(proxyBodyReceived, payload, 'Body should be proxied intact without duplex error');
      const json = await res.json();
      assert.strictEqual(json.orderId, 'ORD-99999');
      console.log('  ✓ Proxying POST /api/orders with BACKEND_ORIGIN succeeds cleanly');
    } finally {
      global.fetch = originalFetch;
    }
  }

  // 6. Non-GET/HEAD request to static asset route
  {
    let assetFetchCalled = false;
    const mockAssets = {
      fetch: async (r) => {
        assetFetchCalled = true;
        return new Response('Should not be called', { status: 200 });
      }
    };
    const req = new Request('https://bangladesh.organic-store.workers.dev/admin.html', {
      method: 'POST',
      body: 'bad'
    });
    const res = await worker.fetch(req, { ASSETS: mockAssets });
    assert.strictEqual(res.status, 405, 'POST to static route should return 405');
    assert.strictEqual(assetFetchCalled, false, 'ASSETS.fetch should NOT be called on POST');
    console.log('  ✓ POST to static route blocked before ASSETS.fetch (preventing error 1101)');
  }

  // 7. GET /admin routes to /admin.html
  {
    let assetPathRequested = '';
    const mockAssets = {
      fetch: async (r) => {
        const u = new URL(r.url);
        assetPathRequested = u.pathname;
        return new Response('<html>Admin</html>', { status: 200, headers: { 'Content-Type': 'text/html' } });
      }
    };
    const req = new Request('https://bangladesh.organic-store.workers.dev/admin', {
      method: 'GET'
    });
    const res = await worker.fetch(req, { ASSETS: mockAssets });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(assetPathRequested, '/admin', 'worker passes request through to ASSETS.fetch');
    console.log('  ✓ GET /admin passes cleanly to ASSETS.fetch');
  }

  console.log('✅ All Cloudflare Worker bridge tests passed successfully!');
}

runWorkerTests().catch((err) => {
  console.error('❌ Worker bridge test failed:', err);
  process.exit(1);
});
