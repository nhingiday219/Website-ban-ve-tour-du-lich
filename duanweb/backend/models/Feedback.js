const { db } = require('../config/firebase');

class Feedback {
  static collection = 'feedback';

  static async create(feedbackData) {
    const feedbackRef = db.collection(this.collection).doc();
    await feedbackRef.set({
      feedbackId: feedbackRef.id,
      ...feedbackData,
      feedbackDate: new Date(),
      createdAt: new Date()
    });
    return feedbackRef.id;
  }

  static async findByProduct(productId, productType) {
    const snapshot = await db.collection(this.collection)
      .where('productId', '==', productId)
      .where('productType', '==', productType)
      .get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }

  static async findAll() {
    const snapshot = await db.collection(this.collection).get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }

  static async calculateAverageRating(productId, productType) {
    const feedbacks = await this.findByProduct(productId, productType);
    if (feedbacks.length === 0) return 0;
    const sum = feedbacks.reduce((acc, fb) => acc + fb.rating, 0);
    return sum / feedbacks.length;
  }
}

module.exports = Feedback;

