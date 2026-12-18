// PATTERN: Repository (data access)
//
// Problem: the brief says the UI must never read or write storage directly,
// and data must flow UI -> service -> repository -> JSON + storage.
//
// How: one Repository per collection (users, hotels, bookings...). It is the
// ONLY code that touches storage. On first launch it copies the JSON seed file
// into storage; after that every change is kept in storage.
//
// If the data later moved to a real server, only this file (and the storage
// adapter) would change. Services and screens would stay the same.

import { AppError, ErrorCode } from '../core/AppError.js';

export class Repository {
  #name;
  #storage;
  #seedLoader;

  /**
   * @param {string} name        collection name, same as the seed file (e.g. 'hotels')
   * @param {object} storage     LocalStorageAdapter or MemoryStorageAdapter
   * @param {Function} seedLoader async (name) => array from the JSON seed file
   */
  constructor(name, storage, seedLoader) {
    this.#name = name;
    this.#storage = storage;
    this.#seedLoader = seedLoader;
  }

  get name() {
    return this.#name;
  }

  async findAll() {
    return this.#readRows();
  }

  async findById(id) {
    const rows = await this.#readRows();
    return rows.find((row) => row.id === id) ?? null;
  }

  async getById(id) {
    const row = await this.findById(id);
    if (!row) throw new AppError(ErrorCode.NOT_FOUND, `${this.#name}: no record with id ${id}`);
    return row;
  }

  async findWhere(predicate) {
    const rows = await this.#readRows();
    return rows.filter(predicate);
  }

  async add(item) {
    const rows = await this.#readRows();
    const row = { ...item, id: item.id ?? Repository.#newId() };
    if (rows.some((existing) => existing.id === row.id)) {
      throw new AppError(ErrorCode.CONFLICT, `${this.#name}: id ${row.id} already exists`);
    }
    rows.push(row);
    this.#writeRows(rows);
    return structuredClone(row);
  }

  async update(id, changes) {
    const rows = await this.#readRows();
    const index = rows.findIndex((row) => row.id === id);
    if (index === -1) throw new AppError(ErrorCode.NOT_FOUND, `${this.#name}: no record with id ${id}`);
    rows[index] = { ...rows[index], ...changes, id };
    this.#writeRows(rows);
    return structuredClone(rows[index]);
  }

  async remove(id) {
    const rows = await this.#readRows();
    const remaining = rows.filter((row) => row.id !== id);
    if (remaining.length === rows.length) {
      throw new AppError(ErrorCode.NOT_FOUND, `${this.#name}: no record with id ${id}`);
    }
    this.#writeRows(remaining);
  }

  /** Throws away saved changes; the next read loads the seed file again. */
  reset() {
    this.#storage.removeItem(this.#key());
  }

  // Storage is read on every call (no cache), so a change made in another
  // tab is always seen here.
  async #readRows() {
    const saved = this.#storage.getItem(this.#key());
    if (saved !== null) return JSON.parse(saved);
    const seed = await this.#seedLoader(this.#name);
    this.#writeRows(seed);
    return structuredClone(seed);
  }

  #writeRows(rows) {
    this.#storage.setItem(this.#key(), JSON.stringify(rows));
  }

  #key() {
    return `klickit.data.${this.#name}`;
  }

  static #newId() {
    return globalThis.crypto.randomUUID();
  }
}
