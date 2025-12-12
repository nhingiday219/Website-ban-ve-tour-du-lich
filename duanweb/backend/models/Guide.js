const { db } = require('../config/firebase');

class Guide {
  static collection = 'guides';

  static async create(guideData) {
    const guideRef = db.collection(this.collection).doc();
    await guideRef.set({
      id: guideRef.id,
      guideId: guideRef.id,
      ...guideData,
      createdAt: new Date()
    });
    return guideRef.id;
  }

  static async findAll() {
    const snapshot = await db.collection(this.collection).get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }

  static async findById(guideId) {
    const snapshot = await db.collection(this.collection)
      .where('guideId', '==', guideId)
      .limit(1)
      .get();
    
    if (snapshot.empty) return null;
    return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
  }

  static async update(guideId, data) {
    const snapshot = await db.collection(this.collection)
      .where('guideId', '==', guideId)
      .limit(1)
      .get();
    
    if (!snapshot.empty) {
      await snapshot.docs[0].ref.update(data);
    }
  }

  static async delete(guideId) {
    const snapshot = await db.collection(this.collection)
      .where('guideId', '==', guideId)
      .limit(1)
      .get();
    
    if (!snapshot.empty) {
      await snapshot.docs[0].ref.delete();
    }
  }
}

module.exports = Guide;

