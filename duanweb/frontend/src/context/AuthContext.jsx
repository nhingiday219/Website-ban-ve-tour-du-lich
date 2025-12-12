import { createContext, useState, useContext, useEffect } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import { auth } from '../config/firebase';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
      
          const token = await firebaseUser.getIdToken();
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          
         
          try {
            const response = await axios.post('/api/auth/verify', { token });
            setUser(response.data.user);
          } catch (error) {
          
            const userData = {
              userId: firebaseUser.uid,
              email: firebaseUser.email,
              username: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
              roleId: 'user'
            };
            await axios.post('/api/auth/create-user', userData);
            setUser(userData);
          }
        } catch (error) {
          console.error('Error getting user data:', error);
          setUser(null);
        }
      } else {
        setUser(null);
        delete axios.defaults.headers.common['Authorization'];
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email, password) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const token = await userCredential.user.getIdToken();
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
    
      try {
        const response = await axios.post('/api/auth/verify', { token });
        setUser(response.data.user);
      } catch (error) {
        
        const userData = {
          userId: userCredential.user.uid,
          email: userCredential.user.email,
          username: userCredential.user.displayName || email.split('@')[0],
          roleId: 'user'
        };
        await axios.post('/api/auth/create-user', userData);
        setUser(userData);
      }
      
      return { success: true };
    } catch (error) {
      let message = 'Đăng nhập thất bại';
      if (error.code === 'auth/user-not-found') {
        message = 'Email không tồn tại';
      } else if (error.code === 'auth/wrong-password') {
        message = 'Mật khẩu không đúng';
      } else if (error.code === 'auth/invalid-email') {
        message = 'Email không hợp lệ';
      }
      return { success: false, message };
    }
  };

  const register = async (userData) => {
    try {
      const { email, password, username, phone } = userData;
      
      
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const token = await userCredential.user.getIdToken();
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      
      const userInfo = {
        userId: userCredential.user.uid,
        email: email,
        username: username,
        phone: phone,
        roleId: 'user'
      };
      
      try {
        const response = await axios.post('/api/auth/create-user', userInfo);
        setUser(response.data.user || userInfo);
      } catch (backendError) {
        console.error('Backend error:', backendError);
  
        setUser(userInfo);
        

        if (backendError.code === 'ECONNREFUSED' || backendError.message.includes('Network Error')) {
          return { 
            success: false, 
            message: 'Không thể kết nối đến server. Vui lòng kiểm tra lại backend server.' 
          };
        }
      }
      
      return { success: true };
    } catch (error) {
      console.error('Registration error:', error);
      let message = 'Đăng ký thất bại';
      
  
      if (error.code === 'auth/email-already-in-use') {
        message = 'Email đã được sử dụng';
      } else if (error.code === 'auth/weak-password') {
        message = 'Mật khẩu quá yếu (tối thiểu 6 ký tự)';
      } else if (error.code === 'auth/invalid-email') {
        message = 'Email không hợp lệ';
      } else if (error.code === 'auth/operation-not-allowed') {
        message = 'Chức năng đăng ký chưa được bật. Vui lòng kiểm tra cài đặt Firebase.';
      } else if (error.code === 'auth/network-request-failed') {
        message = 'Lỗi kết nối mạng. Vui lòng kiểm tra kết nối internet.';
      } else if (error.code === 'auth/configuration-not-found') {
        message = 'Firebase Authentication chưa được cấu hình. Vui lòng kiểm tra Firebase Console và bật Email/Password authentication.';
      } else if (error.code) {
        message = `Đăng ký thất bại: ${error.code} - ${error.message || 'Lỗi không xác định'}`;
      } else if (error.message) {
        message = `Đăng ký thất bại: ${error.message}`;
      }
      
      return { success: false, message };
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      delete axios.defaults.headers.common['Authorization'];
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const value = {
    user,
    login,
    register,
    logout,
    loading,
    isAdmin: user?.roleId === 'admin'
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

