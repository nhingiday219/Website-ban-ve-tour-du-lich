const admin = require('firebase-admin');
const serviceAccount = require("../serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: 'https://duanweb-6dad0.firebaseio.com', 
  storageBucket: 'duanweb-6dad0.firebasestorage.app' 
});

const db = admin.firestore();
const chat = admin.database(); 
module.exports = { chat , db };