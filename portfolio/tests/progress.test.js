import test from 'node:test';
import assert from 'node:assert/strict';
import { createProgress } from '../src/game/progress.js';

test('descobertas são únicas e sobrevivem a falha de armazenamento', () => {
  const storage = {
    getItem() { throw Error('blocked'); },
    setItem() { throw Error('blocked'); },
    removeItem() { throw Error('blocked'); },
  };
  const progress = createProgress({ storage, validIds: ['pizza', 'plant'] });
  progress.discover('pizza');
  progress.discover('pizza');
  progress.discover('unknown');
  assert.deepEqual(progress.getIds(), ['pizza']);
  progress.reset();
  assert.deepEqual(progress.getIds(), []);
});

const key = 'crisfolio.scans.v1';

function memoryStorage(entries = []) {
  const values = new Map(entries);
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key),
  };
}

test('recarrega somente IDs permitidos e nunca expõe a lista interna', () => {
  const storage = memoryStorage([[key, '["pizza","unknown","pizza",42]']]);
  const options = { storage, validIds: ['pizza', 'plant'] };
  const progress = createProgress(options);
  const ids = progress.getIds();
  ids.push('unknown');
  assert.deepEqual(progress.getIds(), ['pizza']);
  progress.discover('plant');
  assert.deepEqual(createProgress(options).getIds(), ['pizza', 'plant']);
});

test('recupera progresso mesmo depois de encontrar JSON inválido', () => {
  const storage = memoryStorage([[key, '{'], ['other', 'preserved']]);
  const options = { storage, validIds: ['pizza'] };
  const progress = createProgress(options);
  assert.deepEqual(progress.getIds(), []);
  progress.discover('pizza');
  assert.deepEqual(createProgress(options).getIds(), ['pizza']);
});

test('reiniciar remove apenas a chave de descobertas', () => {
  const storage = memoryStorage([[key, '["pizza"]'], ['other', 'preserved']]);
  const options = { storage, validIds: ['pizza'] };
  createProgress(options).reset();
  assert.deepEqual(createProgress(options).getIds(), []);
  assert.equal(storage.getItem(key), null);
  assert.equal(storage.getItem('other'), 'preserved');
});
