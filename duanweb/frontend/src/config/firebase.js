
import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";


const firebaseConfig = {
  apiKey: "AIzaSyBlQuXKIbS6RAkLOz7xzcjeKS9WeeArnBo",
  authDomain: "duanweb-6dad0.firebaseapp.com",
  projectId: "duanweb-6dad0",
  storageBucket: "duanweb-6dad0.firebasestorage.app",
  messagingSenderId: "77713820180",
  appId: "1:77713820180:web:135e5a83eae366a679b501",
  measurementId: "G-9GBLMZDWVM"
};


let app;
try {
  if (getApps().length === 0) {
    app = initializeApp(firebaseConfig);
    console.log('Firebase initialized successfully');

  } else {
    app = getApps()[0];
    console.log('Using existing Firebase app');
  }

} catch (error) {
  console.error('Error initializing Firebase:', error);
  throw error;
}


let auth;
try {
  auth = getAuth(app);
  console.log('Firebase Auth initialized successfully');
} catch (error) {
  console.error('Error initializing Firebase Auth:', error);
  throw error;
}


let storage;
try {
  storage = getStorage(app);
  console.log('Firebase Storage initialized successfully');
  
} catch (error) {
  console.error('Error initializing Firebase Storage:', error);
  throw error;
}

export { app, auth, storage };

