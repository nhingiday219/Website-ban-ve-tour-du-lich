const { db } = require('../config/firebase');

class Combo {
  static collection = 'combos';

  static async create(comboData) {
    const comboRef = db.collection(this.collection).doc();
    await comboRef.set({
      comboId: comboRef.id,
      ...comboData,
      createdAt: new Date()
    });
    return comboRef.id;
  }

  static async findAll() {
    const snapshot = await db.collection(this.collection).get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }

  static async findById(comboId) {
    const doc = await db.collection(this.collection).doc(comboId).get();
    if (!doc.exists) return null;
    return { id: doc.id, ...doc.data() };
  }

  static async findByRegion(regionId) {
    const snapshot = await db.collection(this.collection)
      .where('regionid', '==', regionId)
      .get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }

  static async searchByName(searchTerm) {
    const snapshot = await db.collection(this.collection).get();
    const allCombos = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    return allCombos.filter(combo => 
      combo.comboName && combo.comboName.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }

  static async update(comboId, data) {
    await db.collection(this.collection).doc(comboId).update(data);
  }

  static async delete(comboId) {
    await db.collection(this.collection).doc(comboId).delete();
  }
}

module.exports = Combo;

