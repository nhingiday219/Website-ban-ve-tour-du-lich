const { db } = require('../config/firebase');

class Region {
  static collection = 'regions';

  static async create(regionData) {
    const regionRef = db.collection(this.collection).doc();
    await regionRef.set({
      regionId: regionRef.id,
      ...regionData,
      createdAt: new Date()
    });
    return regionRef.id;
  }

  static async findAll() {
    const snapshot = await db.collection(this.collection).get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }

  static async findById(regionId) {
    const doc = await db.collection(this.collection).doc(regionId).get();
    if (!doc.exists) return null;
    return { id: doc.id, ...doc.data() };
  }

  static async update(regionId, data) {
    await db.collection(this.collection).doc(regionId).update(data);
  }

  static async delete(regionId) {
    await db.collection(this.collection).doc(regionId).delete();
  }
}

module.exports = Region;

