import assert from 'node:assert/strict';
import test from 'node:test';
import worker from '../worker.js';

function ask(env) {
  return worker.fetch(new Request('https://cris.run/api/guide', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: 'Quero ver carros autônomos' }),
  }), env);
}

const env = {
  OPENROUTER_API_KEY: 'fake-token',
  GUIDE_LIMIT: { limit: async () => ({ success: true }) },
};

test('the guide uses OpenRouter chat completions and returns an allowed destination', async ({ mock }) => {
  const fetch = mock.method(globalThis, 'fetch', async () => Response.json({
    choices: [{ finish_reason: 'stop', message: { content: '{"reply":"Explore o simulador CARLA.","projectId":"carla"}' } }],
  }));
  const response = await ask(env);
  assert.deepEqual(await response.json(), { reply: 'Explore o simulador CARLA.', projectId: 'carla', source: 'ai' });
  const [url, options] = fetch.mock.calls[0].arguments;
  assert.equal(url, 'https://openrouter.ai/api/v1/chat/completions');
  assert.equal(options.headers.Authorization, 'Bearer fake-token');
  assert.equal(JSON.parse(options.body).response_format.type, 'json_schema');
});

test('the catalog stays available if OpenRouter rejects the request or the quota is reached', async ({ mock }) => {
  const fetch = mock.method(globalThis, 'fetch', async () => new Response(null, { status: 429 }));
  const rejected = await ask(env);
  assert.equal((await rejected.json()).source, 'catalog');
  const limited = await ask({ ...env, GUIDE_LIMIT: { limit: async () => ({ success: false }) } });
  const answer = await limited.json();
  assert.equal(answer.source, 'catalog');
  assert.equal(answer.projectId, 'carla');
  assert.equal(fetch.mock.callCount(), 1);
});
