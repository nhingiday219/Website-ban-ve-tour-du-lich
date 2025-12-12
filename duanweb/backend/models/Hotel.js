const { db } = require('../config/firebase');

class Hotel {
  static collection = 'hotels';

  static async create(hotelData) {
    const hotelRef = db.collection(this.collection).doc();
    await hotelRef.set({
      hotelId: hotelRef.id,
      ...hotelData,
      averageRating: 0,
      createdAt: new Date()
    });
    return hotelRef.id;
  }

  static async findAll() {
    const snapshot = await db.collection(this.collection).get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }

  static async findById(hotelId) {
    const doc = await db.collection(this.collection).doc(hotelId).get();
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
    const allHotels = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    return allHotels.filter(hotel => 
      hotel.hotelName.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }

  static async update(hotelId, data) {
    await db.collection(this.collection).doc(hotelId).update(data);
  }

  static async delete(hotelId) {
    await db.collection(this.collection).doc(hotelId).delete();
  }
}

module.exports = Hotel;

