// Simple in-memory DB shim used for local development when no real MongoDB
// If you have a real MongoDB, you can replace this file or set up the
// routes to use the MongoDB client directly.

const collections = {
  annonces: []
};

function makeObjectId() {
  // simple unique id as string
  return Date.now().toString(36) + Math.random().toString(36).substring(2,9);
}

function matchFilter(item, filter) {
  if (!filter) return true;
  // support {_id: ...} and simple equality checks
  for (const k of Object.keys(filter)) {
    const v = filter[k];
    if (k === '_id') {
      if (String(item._id) !== String(v)) return false;
    } else {
      if (item[k] !== v) return false;
    }
  }
  return true;
}

module.exports = {
  collection(name) {
    if (!collections[name]) collections[name] = [];
    const col = collections[name];

    return {
      find(filter = {}) {
        // return an object with sort and toArray
        let results = col.filter(item => matchFilter(item, filter));
        return {
          sort(sortObj) {
            // very small support: sort by a single field desc/asc
            const [[field, order]] = Object.entries(sortObj || {});
            results = results.sort((a,b) => {
              if (a[field] < b[field]) return order === -1 ? 1 : -1;
              if (a[field] > b[field]) return order === -1 ? -1 : 1;
              return 0;
            });
            return this;
          },
          toArray() {
            // return a copy
            return Promise.resolve(results.map(x => Object.assign({}, x)));
          }
        };
      },
      findOne(filter) {
        const item = col.find(i => matchFilter(i, filter));
        return Promise.resolve(item ? Object.assign({}, item) : null);
      },
      insertOne(doc) {
        const copy = Object.assign({}, doc);
        copy._id = makeObjectId();
        if (!copy.date) copy.date = new Date();
        col.push(copy);
        return Promise.resolve({ insertedId: copy._id });
      },
      updateOne(filter, update) {
        const idx = col.findIndex(i => matchFilter(i, filter));
        if (idx === -1) return Promise.resolve({ matchedCount: 0, modifiedCount: 0 });
        // support $set
        if (update && update.$set) {
          col[idx] = Object.assign({}, col[idx], update.$set);
        }
        return Promise.resolve({ matchedCount: 1, modifiedCount: 1 });
      },
      deleteOne(filter) {
        const idx = col.findIndex(i => matchFilter(i, filter));
        if (idx === -1) return Promise.resolve({ deletedCount: 0 });
        col.splice(idx,1);
        return Promise.resolve({ deletedCount: 1 });
      }
    };
  }
};
