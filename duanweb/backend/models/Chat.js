const { db } = require('../config/firebase');

class Chat {
  static collection = 'chats';
  static messagesCollection = 'messages';


  static async createChat(chatData) {
    const chatRef = db.collection(this.collection).doc();
    await chatRef.set({
      ...chatData,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    return chatRef.id;
  }


  static async getOrCreateChat(userId, adminId = null) {
 
    if (adminId) {
      const snapshot = await db.collection(this.collection)
        .where('userId', '==', userId)
        .where('adminId', '==', adminId)
        .limit(1)
        .get();
      
      if (!snapshot.empty) {
        return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
      }
    } else {
    
      const snapshot = await db.collection(this.collection)
        .where('userId', '==', userId)
        .limit(1)
        .get();
      
      if (!snapshot.empty) {
        return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
      }
    }


    const chatId = await this.createChat({
      userId,
      adminId: adminId || null,
      status: 'active'
    });
    
    return { id: chatId, userId, adminId: adminId || null, status: 'active' };
  }


  static async getChatById(chatId) {
    const doc = await db.collection(this.collection).doc(chatId).get();
    if (!doc.exists) return null;
    return { id: doc.id, ...doc.data() };
  }


  static async getChatsByUser(userId) {
    const snapshot = await db.collection(this.collection)
      .where('userId', '==', userId)
      .get();
    
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }


  static async getChatsByAdmin(adminId) {
    const snapshot = await db.collection(this.collection)
      .where('adminId', '==', adminId)
      .get();
    
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }


  static async getAllActiveChats() {
    try {

      const snapshot = await db.collection(this.collection)
        .where('status', '==', 'active')
        .orderBy('updatedAt', 'desc')
        .get();
      
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {

      console.warn('OrderBy failed, fetching all chats and sorting in memory:', error.message);
      const snapshot = await db.collection(this.collection)
        .where('status', '==', 'active')
        .get();
      
      const chats = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      return chats.sort((a, b) => {
        const aTime = a.updatedAt?.toDate?.() || a.updatedAt || new Date(0);
        const bTime = b.updatedAt?.toDate?.() || b.updatedAt || new Date(0);
        return bTime - aTime;
      });
    }
  }


  static async saveMessage(chatId, messageData) {
    const messageRef = db.collection(this.collection)
      .doc(chatId)
      .collection(this.messagesCollection)
      .doc();
    
    await messageRef.set({
      ...messageData,
      createdAt: new Date()
    });


    await db.collection(this.collection).doc(chatId).update({
      updatedAt: new Date()
    });

    return messageRef.id;
  }


  static async getMessages(chatId, limit = 50) {
    const snapshot = await db.collection(this.collection)
      .doc(chatId)
      .collection(this.messagesCollection)
      .orderBy('createdAt', 'desc')
      .limit(limit)
      .get();
    
    return snapshot.docs
      .map(doc => {
        const data = doc.data();
      
        if (data.createdAt) {
          if (data.createdAt.toDate && typeof data.createdAt.toDate === 'function') {
     
            data.createdAt = data.createdAt.toDate().toISOString();
          } else if (typeof data.createdAt === 'object' && data.createdAt.seconds !== undefined) {
           
            const seconds = data.createdAt.seconds || 0;
            const nanoseconds = data.createdAt.nanoseconds || 0;
            data.createdAt = new Date(seconds * 1000 + nanoseconds / 1000000).toISOString();
          } else if (data.createdAt instanceof Date) {
           
            data.createdAt = data.createdAt.toISOString();
          } else if (typeof data.createdAt === 'string') {
          
           
            const testDate = new Date(data.createdAt);
            if (isNaN(testDate.getTime())) {
              console.warn(`Invalid date string in message ${doc.id}:`, data.createdAt);
              data.createdAt = new Date().toISOString();
            }
          } else {
           
            console.warn(`Unknown createdAt format in message ${doc.id}:`, typeof data.createdAt, data.createdAt);
            data.createdAt = new Date().toISOString();
          }
        } else {
          
          console.warn(`Message ${doc.id} missing createdAt, using current time`);
          data.createdAt = new Date().toISOString();
        }
        return { id: doc.id, ...data };
      })
      .reverse(); 
  }


  static async markAsRead(chatId, userId) {
    const messagesSnapshot = await db.collection(this.collection)
      .doc(chatId)
      .collection(this.messagesCollection)
      .where('read', '==', false)
      .where('senderId', '!=', userId)
      .get();

    const batch = db.batch();
    messagesSnapshot.docs.forEach(doc => {
      batch.update(doc.ref, { read: true, readAt: new Date() });
    });
    await batch.commit();
  }
}

module.exports = Chat;

