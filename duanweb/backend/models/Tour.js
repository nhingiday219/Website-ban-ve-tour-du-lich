const { db } = require('../config/firebase');

class Tour {
  static collection = 'tours';

  static async create(tourData) {
    const tourRef = db.collection(this.collection).doc();
    await tourRef.set({
      tourId: tourRef.id,
      ...tourData,
      averageRating: 0,
      createdAt: new Date()
    });
    return tourRef.id;
  }

  static async findAll() {
    const snapshot = await db.collection(this.collection).get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }

  static async findById(tourId) {
    const doc = await db.collection(this.collection).doc(tourId).get();
    if (!doc.exists) return null;
    return { id: doc.id, ...doc.data() };
  }

  static async findByRegion(regionId) {
    const snapshot = await db.collection(this.collection)
      .where('regionId', '==', regionId)
      .get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }

  static async searchByName(searchTerm) {
    const snapshot = await db.collection(this.collection).get();
    const allTours = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    return allTours.filter(tour => 
      tour.tourName.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }

  static async update(tourId, data) {
    await db.collection(this.collection).doc(tourId).update(data);
  }

  static async delete(tourId) {
    await db.collection(this.collection).doc(tourId).delete();
  }
}

module.exports = Tour;

