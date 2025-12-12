const { db } = require('../config/firebase');

class Image {
  static collection = 'images';

  static async create(imageData) {
    const imageRef = db.collection(this.collection).doc();
    await imageRef.set({
      imageId: imageRef.id,
      ...imageData,
      createdAt: new Date()
    });
    return imageRef.id;
  }

  static async findByProduct(productId, productType) {
    const snapshot = await db.collection(this.collection)
      .where('productId', '==', productId)
      .where('productType', '==', productType)
      .get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }

  static async deleteByProduct(productId, productType) {
    const snapshot = await db.collection(this.collection)
      .where('productId', '==', productId)
      .where('productType', '==', productType)
      .get();
    
    const batch = db.batch();
    snapshot.docs.forEach(doc => batch.delete(doc.ref));
    await batch.commit();
  }
}

module.exports = Image;

