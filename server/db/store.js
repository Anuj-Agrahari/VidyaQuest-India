import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { models } from '../models/schemas.js';
import { createInitialSeedData } from './seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

class DualStore {
  constructor() {
    this.mode = 'json';
    this.data = null;
  }

  async init() {
    const mongoUri = process.env.MONGODB_URI || (process.env.NODE_ENV === 'test' ? null : 'mongodb://127.0.0.1:27017/odisha-vidyaquest');
    if (mongoUri) {
      try {
        await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 1500 });
        this.mode = 'mongodb';
        const seed = createInitialSeedData();
        for (const [colName, docs] of Object.entries(seed)) {
          if (models[colName] && docs.length > 0) {
            const count = await models[colName].countDocuments();
            if (count === 0) {
              await models[colName].insertMany(docs);
            }
          }
        }
        console.log('[DB] Connected to MongoDB:', mongoUri);
        return;
      } catch (err) {
        console.warn('[DB] MongoDB unavailable, falling back to persistent JSON store:', err.message);
      }
    }

    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      this.data = JSON.parse(raw);
    } else {
      this.data = createInitialSeedData();
      this.persistJson();
    }
    this.mode = 'json';
    console.log('[DB] Running with persistent local store:', DB_FILE);
  }

  persistJson() {
    if (this.mode === 'json' && this.data) {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    }
  }

  async find(collection, filter = {}) {
    if (this.mode === 'mongodb') {
      return models[collection].find(filter).lean();
    }
    const list = this.data[collection] || [];
    const entries = Object.entries(filter);
    if (entries.length === 0) return [...list];
    return list.filter((item) => entries.every(([k, v]) => item[k] === v));
  }

  async findOne(collection, filter = {}) {
    if (this.mode === 'mongodb') {
      return models[collection].findOne(filter).lean();
    }
    const list = this.data[collection] || [];
    const entries = Object.entries(filter);
    return list.find((item) => entries.every(([k, v]) => item[k] === v)) || null;
  }

  async insert(collection, doc) {
    if (this.mode === 'mongodb') {
      const created = await models[collection].create(doc);
      return created.toObject();
    }
    if (!this.data[collection]) this.data[collection] = [];
    this.data[collection].push(doc);
    this.persistJson();
    return doc;
  }

  async updateOne(collection, filter, updater) {
    if (this.mode === 'mongodb') {
      if (typeof updater === 'function') {
        const current = await models[collection].findOne(filter).lean();
        if (!current) return null;
        const next = updater(current);
        const { _id, __v, ...safeNext } = next;
        return models[collection].findOneAndUpdate(filter, { $set: safeNext }, { new: true }).lean();
      }
      return models[collection].findOneAndUpdate(filter, { $set: updater }, { new: true }).lean();
    }
    const list = this.data[collection] || [];
    const entries = Object.entries(filter);
    const idx = list.findIndex((item) => entries.every(([k, v]) => item[k] === v));
    if (idx === -1) return null;
    const current = list[idx];
    const next = typeof updater === 'function' ? updater(current) : { ...current, ...updater };
    list[idx] = next;
    this.persistJson();
    return next;
  }

  async deleteOne(collection, filter) {
    if (this.mode === 'mongodb') {
      const res = await models[collection].deleteOne(filter);
      return res.deletedCount > 0;
    }
    const list = this.data[collection] || [];
    const entries = Object.entries(filter);
    const idx = list.findIndex((item) => entries.every(([k, v]) => item[k] === v));
    if (idx === -1) return false;
    list.splice(idx, 1);
    this.persistJson();
    return true;
  }

  getCollectionNames() {
    return Object.keys(models);
  }
}

export const db = new DualStore();
