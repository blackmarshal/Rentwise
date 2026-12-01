import crypto from "crypto";
import fs from "fs";
import path from "path";
import { isMongoConnected } from "./mongo.js";

const STORE_PATH = path.resolve(process.cwd(), "src/database/localdb.json");

let storeCache = null;

const loadStore = () => {
  if (storeCache) return storeCache;
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, "utf8");
      storeCache = raw.trim() ? JSON.parse(raw) : {};
    } else {
      storeCache = {};
    }
  } catch {
    storeCache = {};
  }
  return storeCache;
};

const persistStore = () => {
  const dir = path.dirname(STORE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const serialized = JSON.stringify(storeCache, null, 2);
  const tmpPath = `${STORE_PATH}.tmp`;
  try {
    fs.writeFileSync(tmpPath, serialized, "utf8");
    fs.renameSync(tmpPath, STORE_PATH);
  } catch (err) {
    fs.writeFileSync(STORE_PATH, serialized, "utf8");
    try {
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
    } catch {
      // ignore cleanup error
    }
  }
};

const getCollection = (name) => {
  const store = loadStore();
  if (!Array.isArray(store[name])) {
    store[name] = [];
  }
  return store[name];
};

const normalizeDoc = (doc) => {
  if (!doc) return null;
  const plain = typeof doc.toObject === "function" ? doc.toObject() : { ...doc };
  const id = String(plain.id || plain._id || "");
  return { ...plain, _id: id, id };
};

const matchesCondition = (value, cond) => {
  if (cond && typeof cond === "object" && !Array.isArray(cond) && !(cond instanceof Date)) {
    if ("$regex" in cond) {
      const flags = cond.$options || "";
      const re = new RegExp(cond.$regex, flags);
      return re.test(String(value ?? ""));
    }
    if ("$in" in cond) {
      return Array.isArray(cond.$in) && cond.$in.includes(value);
    }
    if ("$ne" in cond) {
      return value !== cond.$ne;
    }
    if ("$gte" in cond && Number(value) < Number(cond.$gte)) return false;
    if ("$lte" in cond && Number(value) > Number(cond.$lte)) return false;
    if ("$gt" in cond && Number(value) <= Number(cond.$gt)) return false;
    if ("$lt" in cond && Number(value) >= Number(cond.$lt)) return false;
    return true;
  }
  if (Array.isArray(value)) {
    return value.includes(cond);
  }
  return value === cond;
};

const matchesFilter = (doc, filter = {}) => {
  if (!filter || Object.keys(filter).length === 0) return true;
  return Object.entries(filter).every(([key, cond]) => {
    if (key === "$or" && Array.isArray(cond)) {
      return cond.some((subFilter) => matchesFilter(doc, subFilter));
    }
    if (key === "$and" && Array.isArray(cond)) {
      return cond.every((subFilter) => matchesFilter(doc, subFilter));
    }
    if (key === "_id" || key === "id") {
      return String(doc._id || doc.id) === String(cond);
    }
    const target = key.includes(".")
      ? key.split(".").reduce((acc, part) => (acc == null ? undefined : acc[part]), doc)
      : doc[key];
    return matchesCondition(target, cond);
  });
};

const compareDocs = (a, b, sortSpec = {}) => {
  for (const [field, dir] of Object.entries(sortSpec)) {
    const av = a[field];
    const bv = b[field];
    if (av === bv) continue;
    const order = dir === -1 || dir === "desc" ? -1 : 1;
    if (av == null) return 1;
    if (bv == null) return -1;
    return av > bv ? order : -order;
  }
  return 0;
};

/**
 * Creates a unified repository backed by Mongoose when MongoDB is connected,
 * or an atomic JSON disk store when MongoDB is unavailable.
 */
export const createRepository = (Model, collectionName) => ({
  async find(filter = {}, { sort = { createdAt: -1 }, skip = 0, limit = 0 } = {}) {
    if (isMongoConnected() && Model) {
      let q = Model.find(filter).sort(sort);
      if (skip) q = q.skip(skip);
      if (limit) q = q.limit(limit);
      const rows = await q.lean();
      return rows.map(normalizeDoc);
    }
    const all = getCollection(collectionName).filter((doc) => matchesFilter(doc, filter));
    all.sort((a, b) => compareDocs(a, b, sort));
    const sliced = limit > 0 ? all.slice(skip, skip + limit) : all.slice(skip);
    return sliced.map(normalizeDoc);
  },

  async findOne(filter = {}) {
    if (isMongoConnected() && Model) {
      const row = await Model.findOne(filter).lean();
      return normalizeDoc(row);
    }
    const found = getCollection(collectionName).find((doc) => matchesFilter(doc, filter));
    return normalizeDoc(found);
  },

  async findById(id) {
    if (!id) return null;
    if (isMongoConnected() && Model) {
      const row = await Model.findById(id).lean().catch(() => null);
      if (row) return normalizeDoc(row);
      const byCustomId = await Model.findOne({ id: String(id) }).lean().catch(() => null);
      return normalizeDoc(byCustomId);
    }
    const found = getCollection(collectionName).find(
      (doc) => String(doc._id) === String(id) || String(doc.id) === String(id)
    );
    return normalizeDoc(found);
  },

  async create(data) {
    const now = new Date().toISOString();
    if (isMongoConnected() && Model) {
      const created = await Model.create(data);
      return normalizeDoc(created);
    }
    const list = getCollection(collectionName);
    const id = data.id || data._id || crypto.randomBytes(12).toString("hex");
    const doc = {
      ...data,
      _id: String(id),
      id: String(id),
      createdAt: data.createdAt || now,
      updatedAt: now,
    };
    list.push(doc);
    persistStore();
    return normalizeDoc(doc);
  },

  async updateById(id, patch) {
    if (!id) return null;
    if (isMongoConnected() && Model) {
      const updated = await Model.findByIdAndUpdate(
        id,
        { $set: patch },
        { returnDocument: "after" }
      )
        .lean()
        .catch(() => null);
      if (updated) return normalizeDoc(updated);
      const byCustom = await Model.findOneAndUpdate(
        { id: String(id) },
        { $set: patch },
        { returnDocument: "after" }
      )
        .lean()
        .catch(() => null);
      return normalizeDoc(byCustom);
    }
    const list = getCollection(collectionName);
    const idx = list.findIndex(
      (doc) => String(doc._id) === String(id) || String(doc.id) === String(id)
    );
    if (idx === -1) return null;
    list[idx] = {
      ...list[idx],
      ...patch,
      _id: list[idx]._id,
      id: list[idx].id || list[idx]._id,
      updatedAt: new Date().toISOString(),
    };
    persistStore();
    return normalizeDoc(list[idx]);
  },

  async updateMany(filter, patch) {
    if (isMongoConnected() && Model) {
      await Model.updateMany(filter, { $set: patch });
      return true;
    }
    const list = getCollection(collectionName);
    const now = new Date().toISOString();
    let changed = false;
    for (let i = 0; i < list.length; i++) {
      if (matchesFilter(list[i], filter)) {
        list[i] = { ...list[i], ...patch, updatedAt: now };
        changed = true;
      }
    }
    if (changed) persistStore();
    return changed;
  },

  async deleteById(id) {
    if (isMongoConnected() && Model) {
      const deleted = await Model.findByIdAndDelete(id).lean().catch(() => null);
      if (deleted) return true;
      const byCustom = await Model.findOneAndDelete({ id: String(id) }).lean().catch(() => null);
      return Boolean(byCustom);
    }
    const list = getCollection(collectionName);
    const idx = list.findIndex(
      (doc) => String(doc._id) === String(id) || String(doc.id) === String(id)
    );
    if (idx === -1) return false;
    list.splice(idx, 1);
    persistStore();
    return true;
  },

  async count(filter = {}) {
    if (isMongoConnected() && Model) {
      return Model.countDocuments(filter);
    }
    return getCollection(collectionName).filter((doc) => matchesFilter(doc, filter)).length;
  },
});
