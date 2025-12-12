import axios from 'axios';

// Upload images via backend API
export const uploadMultipleImages = async (files, folder = 'products', onProgress) => {
  try {
    if (!files || files.length === 0) {
      return [];
    }
    
    const fileArray = Array.isArray(files) ? files : Array.from(files);
    
    // Validate files
    for (const file of fileArray) {
      if (file.size > 10 * 1024 * 1024) {
        throw new Error(`File ${file.name} quá lớn (tối đa 10MB)`);
      }
      if (!file.type.startsWith('image/')) {
        throw new Error(`File ${file.name} không phải là ảnh`);
      }
    }
    
    // Create FormData
    const formData = new FormData();
    fileArray.forEach((file) => {
      formData.append('images', file);
    });
    formData.append('folder', folder);
    
    // Show initial progress
    if (onProgress) {
      onProgress(0, fileArray.length, 'Đang chuẩn bị upload...');
    }
    
    console.log(`Uploading ${fileArray.length} images to backend...`);
    
    // Upload to backend
    const response = await axios.post('/api/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          const currentFile = Math.floor((percentCompleted / 100) * fileArray.length);
          if (currentFile < fileArray.length) {
            onProgress(currentFile + 1, fileArray.length, fileArray[currentFile].name);
          }
        }
      },
      timeout: 120000, // 2 minutes timeout
    });
    
    if (response.data && response.data.urls) {
      console.log(`Successfully uploaded ${response.data.urls.length} images`);
      if (onProgress) {
        onProgress(fileArray.length, fileArray.length, 'Hoàn thành!');
      }
      return response.data.urls;
    } else {
      throw new Error('Không nhận được URL từ server');
    }
  } catch (error) {
    console.error('Error uploading multiple images:', error);
    
    if (error.response) {
      // Server responded with error
      throw new Error(error.response.data?.message || `Lỗi upload: ${error.response.status}`);
    } else if (error.request) {
      // Request was made but no response
      throw new Error('Không thể kết nối đến server. Vui lòng kiểm tra kết nối internet.');
    } else {
      // Error in request setup
      throw new Error(error.message || 'Lỗi upload ảnh');
    }
  }
};

