import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestDb } from '../setup/db.setup.js';

let db;
let SqliteStorage;
let deleteMatterStorageForNode;

beforeAll(async () => {
  db = createTestDb();
  vi.doMock('../../src/config/db.js', () => ({ default: db }));
  ({ SqliteStorage, deleteMatterStorageForNode } = await import('../../src/matter/modules/SqliteStorage.js'));
});

beforeEach(() => {
  db.prepare('DELETE FROM matter_storage').run();
});

afterAll(() => {
  vi.doUnmock('../../src/config/db.js');
  db?.close();
});

function createInitializedStorage() {
  const storage = new SqliteStorage();
  storage.initialize();
  return storage;
}

function createInitializedStorageForNamespace(namespace) {
  const storage = new SqliteStorage(namespace);
  storage.initialize();
  return storage;
}

describe('SqliteStorage', () => {
  it('stores JSON values with set(contexts, key, value) and retrieves parsed values', () => {
    const storage = createInitializedStorage();
    const value = {
      enabled: true,
      count: 2,
      nested: { label: 'kitchen' },
      list: ['on', 'off'],
    };

    storage.set(['fabric', 'node-1'], 'state', value);

    expect(storage.get(['fabric', 'node-1'], 'state')).toEqual(value);
    const rows = db.prepare('SELECT key, value FROM matter_storage').all();
    expect(rows[0].key).toMatch(/^json:/);
    expect(rows[0].value)
      .toBe(JSON.stringify(value));
  });

  it('stores multiple key/value pairs when set receives an object', () => {
    const storage = createInitializedStorage();

    storage.set(['fabric'], {
      alpha: { value: 1 },
      beta: ['two'],
    });

    expect(storage.get(['fabric'], 'alpha')).toEqual({ value: 1 });
    expect(storage.get(['fabric'], 'beta')).toEqual(['two']);
  });

  it('returns direct local keys for a context without returning nested child keys', () => {
    const storage = createInitializedStorage();
    storage.set(['fabric'], 'alpha', 1);
    storage.set(['fabric'], 'beta', 2);
    storage.set(['fabric', 'node-1'], 'child', 3);
    storage.set([], 'rootKey', 4);

    expect(storage.keys(['fabric']).sort()).toEqual(['alpha', 'beta']);
    expect(storage.keys([])).toEqual(['rootKey']);
  });

  it('deletes exactly the requested key', () => {
    const storage = createInitializedStorage();
    storage.set(['fabric'], 'target', 'remove-me');
    storage.set(['fabric'], 'other', 'keep-me');

    storage.delete(['fabric'], 'target');

    expect(storage.get(['fabric'], 'target')).toBeUndefined();
    expect(storage.get(['fabric'], 'other')).toBe('keep-me');
  });

  it('clearAll(contexts) deletes only the matching context prefix', () => {
    const storage = createInitializedStorage();
    storage.set(['fabric', 'node-1'], 'state', 'delete');
    storage.set(['fabric', 'node-1', 'endpoint-1'], 'state', 'delete-nested');
    storage.set(['fabric', 'node-2'], 'state', 'keep-sibling');
    storage.set(['fabrication', 'node-1'], 'state', 'keep-similar-prefix');
    storage.set([], 'rootKey', 'keep-root');

    storage.clearAll(['fabric', 'node-1']);

    expect(storage.get(['fabric', 'node-1'], 'state')).toBeUndefined();
    expect(storage.get(['fabric', 'node-1', 'endpoint-1'], 'state')).toBeUndefined();
    expect(storage.get(['fabric', 'node-2'], 'state')).toBe('keep-sibling');
    expect(storage.get(['fabrication', 'node-1'], 'state')).toBe('keep-similar-prefix');
    expect(storage.get([], 'rootKey')).toBe('keep-root');
  });

  it('keeps dots, percent signs, and underscores inside literal key segments', () => {
    const storage = createInitializedStorage();
    storage.set(['fabric.v1', 'node_1'], 'state%current', 'safe');
    storage.set(['fabric', 'v1', 'node_1'], 'state%current', 'other');

    expect(storage.get(['fabric.v1', 'node_1'], 'state%current')).toBe('safe');
    expect(storage.get(['fabric', 'v1', 'node_1'], 'state%current')).toBe('other');
    expect(storage.contexts([]).sort()).toEqual(['fabric', 'fabric.v1']);
  });

  it('isolates namespaces while retaining default namespace legacy reads', () => {
    db.prepare('INSERT INTO matter_storage (key, value) VALUES (?, ?)').run('fabric.node-1.state', JSON.stringify('legacy'));

    const defaultStorage = createInitializedStorage();
    const secondaryStorage = createInitializedStorageForNamespace('secondary');

    expect(defaultStorage.get(['fabric', 'node-1'], 'state')).toBe('legacy');
    expect(secondaryStorage.get(['fabric', 'node-1'], 'state')).toBeUndefined();

    secondaryStorage.set(['fabric', 'node-1'], 'state', 'secondary');
    expect(defaultStorage.get(['fabric', 'node-1'], 'state')).toBe('legacy');
    expect(secondaryStorage.get(['fabric', 'node-1'], 'state')).toBe('secondary');
  });

  it('deletes node storage by exact node segment only', () => {
    const storage = createInitializedStorage();
    storage.set(['fabric', 'node-3'], 'state', 'delete');
    storage.set(['fabric', 'node-33'], 'state', 'keep');
    storage.set(['fabric', 'other'], 'node-3', 'keep-key-name');

    deleteMatterStorageForNode('3');

    expect(storage.get(['fabric', 'node-3'], 'state')).toBeUndefined();
    expect(storage.get(['fabric', 'node-33'], 'state')).toBe('keep');
    expect(storage.get(['fabric', 'other'], 'node-3')).toBe('keep-key-name');
  });
});
