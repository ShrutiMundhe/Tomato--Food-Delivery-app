// routes/foodRoute.js
import express from 'express';
import multer from 'multer';
import { addFood ,listFood,removeFood} from '../controllers/foodController.js';

const router = express.Router();

// configure storage (example)
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename:   (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

router.post('/add', upload.single('image'), addFood);

router.get("/list",listFood)
router.post("/remove",removeFood);



export default router;
