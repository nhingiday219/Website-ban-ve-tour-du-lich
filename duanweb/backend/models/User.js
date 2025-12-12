const { db } = require('../config/firebase');

class User {
  static collection = 'users';

  static async create(userData) {
    // neu userId da co thi cap nhat, chua thi tao moi
    const userId = userData.userId;
    const userRef = userId 
      ? db.collection(this.collection).doc(userId)
      : db.collection(this.collection).doc();
    
    const now = new Date();
    await userRef.set({
      userId: userId || userRef.id,
      fullName: userData.fullName || userData.username || '',
      dateOfBirth: userData.dateOfBirth || null,
      phone: userData.phone || '',
      roleId: userData.roleId || 'user',
      lastLoginAt: userData.lastLoginAt || now,
      createdAt: now,
      email: userData.email,
      username: userData.username || userData.fullName || userData.email?.split('@')[0] || 'User'
    }, { merge: true });
    return userId || userRef.id;
  }

  static async findByEmail(email) {
    const snapshot = await db.collection(this.collection)
      .where('email', '==', email)
      .limit(1)
      .get();
    
    if (snapshot.empty) return null;
    return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
  }

  static async findById(userId) {
    const doc = await db.collection(this.collection).doc(userId).get();
    if (!doc.exists) return null;
    return { id: doc.id, ...doc.data() };
  }

  static async update(userId, data) {
    await db.collection(this.collection).doc(userId).update(data);
  }

  static async findAll() {
    const snapshot = await db.collection(this.collection).get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }

  static async delete(userId) {
    await db.collection(this.collection).doc(userId).delete();
  }
}

module.exports = User;

