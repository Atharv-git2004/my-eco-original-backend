const multer = require('multer');

const storage = multer.diskStorage({
    destination: (req, file, callback) => {
        callback(null, './uploads'); // Folder where the image should be saved
    },
    filename: (req, file, callback) => {
        callback(null, `image-${Date.now()}-${file.originalname}`);
    }
});

const upload = multer({ storage });
module.exports = upload;