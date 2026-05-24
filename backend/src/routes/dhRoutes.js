import express from 'express';
import { initiateExchange, completeExchange } from '../controllers/dhController.js';

const router = express.Router();

router.post('/initiate', initiateExchange);
router.post('/complete', completeExchange);

export default router;