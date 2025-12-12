const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: 'dxlpidi1w',
  api_key: '832466966414779',
  api_secret: 'jWeoiuRO8-BsX8qccd6e5Pms2-w'
});

console.log('Cloudinary da duoc cau hinh voi cloud_name:', cloudinary.config().cloud_name);

module.exports = cloudinary;

