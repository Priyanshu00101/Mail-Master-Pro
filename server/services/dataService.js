const fs = require('fs');
const path = require('path');
const { generateId } = require('../utils/generateId');

const DATA_DIR = path.join(__dirname, '..', 'data');

/**
 * Create a data service for a specific JSON data file.
 * Implements the repository pattern with CRUD operations.
 * @param {string} filename - The JSON filename (e.g., 'users.json')
 * @returns {Object} Data service object with CRUD methods
 */
function createDataService(filename) {
  const filePath = path.join(DATA_DIR, filename);

  // Ensure the data directory and file exist
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify([], null, 2), 'utf-8');
  }

  /**
   * Read all records from the JSON file
   * @returns {Array} All records
   */
  function readAll() {
    try {
      const raw = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(raw);
    } catch (err) {
      return [];
    }
  }

  /**
   * Write all records to the JSON file
   * @param {Array} data - Records to write
   */
  function writeAll(data) {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  }

  return {
    /**
     * Find all records, optionally filtered by a predicate function
     * @param {Function} [filter] - Optional filter predicate (record) => boolean
     * @returns {Array} Matching records
     */
    findAll(filter) {
      const data = readAll();
      if (typeof filter === 'function') {
        return data.filter(filter);
      }
      return data;
    },

    /**
     * Find a single record by its id
     * @param {string} id - The record ID
     * @returns {Object|null} The matching record or null
     */
    findById(id) {
      const data = readAll();
      return data.find(item => item.id === id) || null;
    },

    /**
     * Find the first record matching a predicate
     * @param {Function} predicate - Predicate function (record) => boolean
     * @returns {Object|null} The first matching record or null
     */
    findOne(predicate) {
      const data = readAll();
      return data.find(predicate) || null;
    },

    /**
     * Create a new record with auto-generated id and timestamps
     * @param {Object} record - The record data to create
     * @returns {Object} The created record with id and timestamps
     */
    create(record) {
      const data = readAll();
      const now = new Date().toISOString();
      const newRecord = {
        id: generateId(),
        ...record,
        createdAt: record.createdAt || now,
        updatedAt: record.updatedAt || now
      };
      data.push(newRecord);
      writeAll(data);
      return newRecord;
    },

    /**
     * Update a record by id
     * @param {string} id - The record ID to update
     * @param {Object} updates - Fields to update
     * @returns {Object|null} The updated record or null if not found
     */
    update(id, updates) {
      const data = readAll();
      const index = data.findIndex(item => item.id === id);
      if (index === -1) return null;

      const now = new Date().toISOString();
      data[index] = {
        ...data[index],
        ...updates,
        id: data[index].id, // prevent id from being overwritten
        createdAt: data[index].createdAt, // preserve original createdAt
        updatedAt: now
      };
      writeAll(data);
      return data[index];
    },

    /**
     * Delete a record by id
     * @param {string} id - The record ID to delete
     * @returns {boolean} True if record was deleted, false if not found
     */
    delete(id) {
      const data = readAll();
      const index = data.findIndex(item => item.id === id);
      if (index === -1) return false;
      data.splice(index, 1);
      writeAll(data);
      return true;
    },

    /**
     * Delete all records matching a predicate
     * @param {Function} predicate - Predicate function (record) => boolean
     * @returns {number} Number of records deleted
     */
    deleteMany(predicate) {
      const data = readAll();
      const before = data.length;
      const remaining = data.filter(item => !predicate(item));
      writeAll(remaining);
      return before - remaining.length;
    },

    /**
     * Count records, optionally filtered by a predicate
     * @param {Function} [filter] - Optional filter predicate
     * @returns {number} Count of matching records
     */
    count(filter) {
      const data = readAll();
      if (typeof filter === 'function') {
        return data.filter(filter).length;
      }
      return data.length;
    }
  };
}

module.exports = { createDataService };
