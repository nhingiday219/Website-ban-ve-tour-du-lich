const { db } = require('../config/firebase');

class Booking {
  static collection = 'bookings';

  static async create(bookingData) {
    const bookingRef = db.collection(this.collection).doc();
    await bookingRef.set({
      id: bookingRef.id,
      ...bookingData,
      bookingDate: new Date(),
      createdAt: new Date()
    });
    return bookingRef.id;
  }

  static async findByUserId(userId) {
    const snapshot = await db.collection(this.collection)
      .where('userId', '==', userId)
      .get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }

  static async findAll() {
    const snapshot = await db.collection(this.collection).get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }

  static async findById(id) {
    const doc = await db.collection(this.collection).doc(id).get();
    if (!doc.exists) return null;
    return { id: doc.id, ...doc.data() };
  }

  static async delete(id) {
    await db.collection(this.collection).doc(id).delete();
  }
}

module.exports = Booking;

