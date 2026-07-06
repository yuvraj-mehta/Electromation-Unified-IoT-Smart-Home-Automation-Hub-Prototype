import db from '../../config/db.js';
import { fromJson, StorageError, SyncStorage, toJson } from '@matter/main';

const KEY_PREFIX = 'json:';
const DEFAULT_NAMESPACE = 'default';

const insertStmt = db.prepare('REPLACE INTO matter_storage (key, value) VALUES (?, ?)');
const getStmt = db.prepare('SELECT value FROM matter_storage WHERE key = ?');
const deleteStmt = db.prepare('DELETE FROM matter_storage WHERE key = ?');
const allRowsStmt = db.prepare('SELECT key FROM matter_storage');

/**
 * Encodes context path segments into a unified prefixed JSON string.
 * @param {string[]} segments - The path segments to encode.
 * @returns {string} The encoded database storage key.
 */
function encodeSegments(segments) {
    return `${KEY_PREFIX}${JSON.stringify(segments.map(String))}`;
}

/**
 * Decodes a raw storage key from the database into its original segments and legacy status.
 * @param {string} storedKey - The raw key string stored in the database.
 * @returns {{ segments: string[], legacy: boolean }|null} The decoded segments and flag, or null if invalid format.
 */
function decodeStoredKey(storedKey) {
    if (storedKey.startsWith(KEY_PREFIX)) {
        try {
            const segments = JSON.parse(storedKey.slice(KEY_PREFIX.length));
            if (Array.isArray(segments) && segments.every(s => typeof s === 'string')) {
                return { segments, legacy: false };
            }
        } catch {
            return null;
        }
        return null;
    }

    return {
        segments: [DEFAULT_NAMESPACE, ...storedKey.split('.')],
        legacy: true,
    };
}

/**
 * Validates if the key segments start with a given namespace and sequence of contexts.
 * @param {string[]} segments - The decoded key segments.
 * @param {string} namespace - The target namespace to match.
 * @param {string[]} contexts - The hierarchy of context strings to match.
 * @returns {boolean} True if the segments begin with the namespace and contexts.
 */
function hasContextPrefix(segments, namespace, contexts) {
    if (segments[0] !== namespace) return false;
    for (let i = 0; i < contexts.length; i += 1) {
        if (segments[i + 1] !== String(contexts[i])) return false;
    }
    return true;
}

/**
 * Retrieves all stored keys from the SQLite database that belong to a namespace and context path.
 * @param {string} namespace - The namespace to query.
 * @param {string[]} contexts - The context path sequence.
 * @returns {Array<{ key: string, parsed: { segments: string[], legacy: boolean } }>} Array of matching database records.
 */
function matchingStoredKeys(namespace, contexts) {
    const rows = allRowsStmt.all();
    return rows
        .map(row => ({ key: row.key, parsed: decodeStoredKey(row.key) }))
        .filter(({ parsed }) => parsed && hasContextPrefix(parsed.segments, namespace, contexts));
}

/**
 * Deletes all stored persistent data associated with a specific Matter nodeId.
 * Iterates through all keys and removes keys containing the nodeId pattern in context segments.
 * @param {string} nodeIdStr - The nodeId string to remove storage for.
 * @returns {void}
 */
export function deleteMatterStorageForNode(nodeIdStr) {
    const exactNodeSegment = `node-${nodeIdStr}`;
    for (const { key, parsed } of allRowsStmt.all().map(row => ({ key: row.key, parsed: decodeStoredKey(row.key) }))) {
        if (!parsed) continue;
        const contextSegments = parsed.segments.slice(1, -1);
        if (contextSegments.includes(exactNodeSegment)) {
            deleteStmt.run(key);
        }
    }
}

export class SqliteStorage extends SyncStorage {
    #initialized = false;
    #namespace;

    constructor(namespace = DEFAULT_NAMESPACE) {
        super();
        this.#namespace = String(namespace || DEFAULT_NAMESPACE);
    }

    get initialized() {
        return this.#initialized;
    }

    /**
     * Initializes the storage engine.
     * @throws {StorageError} If the storage engine is already initialized.
     * @returns {void}
     */
    initialize() {
        if (this.initialized) throw new StorageError('Storage already initialized!');
        this.#initialized = true;
    }

    /**
     * Closes the storage engine and marks it as uninitialized.
     * @returns {void}
     */
    close() {
        this.#initialized = false;
    }

    /**
     * Helper to assemble namespace, contexts, and key into a single segments path array.
     * @param {string[]} contexts - Context path array.
     * @param {string} key - Identifier.
     * @returns {string[]} Combined segments array.
     */
    _segments(contexts, key) {
        return [this.#namespace, ...contexts.map(String), String(key)];
    }

    /**
     * Encodes contexts and key into the modern database storage key string.
     * @param {string[]} contexts - Context path array.
     * @param {string} key - Identifier.
     * @returns {string} Prefixed storage key.
     */
    _buildKey(contexts, key) {
        return encodeSegments(this._segments(contexts, key));
    }

    /**
     * Formats contexts and key into a legacy dot-separated storage key string if applicable.
     * @param {string[]} contexts - Context path array.
     * @param {string} key - Identifier.
     * @returns {string|null} Dot-separated key or null if namespace is not default.
     */
    _legacyBuildKey(contexts, key) {
        if (this.#namespace !== DEFAULT_NAMESPACE) return null;
        if (contexts.length === 0) return String(key);
        return [...contexts.map(String), String(key)].join('.');
    }

    /**
     * Asserts that the storage engine has been initialized.
     * @throws {StorageError} If storage is not initialized.
     * @returns {void}
     */
    _assertInitialized() {
        if (!this.initialized) throw new StorageError('Storage is not initialized');
    }

    /**
     * Retrieves a value from SQLite storage by contexts and key.
     * Checks modern key format first, falling back to legacy format.
     * @param {string[]} contexts - Context path array.
     * @param {string} key - Identifier.
     * @returns {*} The parsed JSON value, or undefined if not found.
     */
    get(contexts, key) {
        this._assertInitialized();
        const fullKey = this._buildKey(contexts, key);
        const row = getStmt.get(fullKey);
        if (row) {
            return fromJson(row.value);
        }

        const legacyKey = this._legacyBuildKey(contexts, key);
        if (legacyKey) {
            const legacyRow = getStmt.get(legacyKey);
            if (legacyRow) return fromJson(legacyRow.value);
        }
        return undefined;
    }

    /**
     * Persists key-value pairs or multiple parameters in SQLite storage.
     * @param {string[]} contexts - Context path array.
     * @param {string|Record<string, *>} keyOrValues - The string key, or an object mapping multiple keys to values.
     * @param {*} [value] - The value to store (ignored if keyOrValues is an object).
     * @returns {void}
     */
    set(contexts, keyOrValues, value) {
        this._assertInitialized();
        if (typeof keyOrValues === 'string') {
            const fullKey = this._buildKey(contexts, keyOrValues);
            insertStmt.run(fullKey, toJson(value));
            const legacyKey = this._legacyBuildKey(contexts, keyOrValues);
            if (legacyKey) deleteStmt.run(legacyKey);
            return;
        }

        for (const [key, currentValue] of Object.entries(keyOrValues)) {
            const fullKey = this._buildKey(contexts, key);
            insertStmt.run(fullKey, toJson(currentValue));
            const legacyKey = this._legacyBuildKey(contexts, key);
            if (legacyKey) deleteStmt.run(legacyKey);
        }
    }

    /**
     * Removes a key-value record from SQLite storage.
     * @param {string[]} contexts - Context path array.
     * @param {string} key - Identifier.
     * @returns {void}
     */
    delete(contexts, key) {
        this._assertInitialized();
        deleteStmt.run(this._buildKey(contexts, key));
        const legacyKey = this._legacyBuildKey(contexts, key);
        if (legacyKey) deleteStmt.run(legacyKey);
    }

    /**
     * Lists all keys stored directly within the given contexts path.
     * @param {string[]} contexts - Context path array.
     * @returns {string[]} List of matching key names.
     */
    keys(contexts) {
        this._assertInitialized();
        const uniqueKeys = new Set();
        for (const { parsed } of matchingStoredKeys(this.#namespace, contexts)) {
            const localSegments = parsed.segments.slice(contexts.length + 1);
            if (localSegments.length === 1) uniqueKeys.add(localSegments[0]);
        }
        return Array.from(uniqueKeys);
    }

    /**
     * Retrieves an object mapping keys to values for all items in the given contexts path.
     * @param {string[]} contexts - Context path array.
     * @returns {Record<string, *>} Map of key-value pairs.
     */
    values(contexts) {
        this._assertInitialized();
        const values = {};
        for (const key of this.keys(contexts)) {
            values[key] = this.get(contexts, key);
        }
        return values;
    }

    /**
     * Lists all child context levels directly under the given contexts path.
     * @param {string[]} contexts - Context path array.
     * @returns {string[]} List of sub-context names.
     */
    contexts(contexts) {
        this._assertInitialized();
        const foundContexts = new Set();

        for (const { parsed } of matchingStoredKeys(this.#namespace, contexts)) {
            const localSegments = parsed.segments.slice(contexts.length + 1);
            if (localSegments.length > 1 && localSegments[0]) foundContexts.add(localSegments[0]);
        }

        return Array.from(foundContexts);
    }

    /**
     * Clears all storage keys and sub-contexts located under the given contexts path.
     * @param {string[]} contexts - Context path array.
     * @returns {void}
     */
    clearAll(contexts) {
        this._assertInitialized();
        for (const { key } of matchingStoredKeys(this.#namespace, contexts)) {
            deleteStmt.run(key);
        }
    }
}
