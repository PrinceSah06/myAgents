import express from "express";

import { agent } from "../controllers/agent.controller.js";
import { uploadDocument } from "../controllers/upload.controller.js";
import { uploadPDF } from "../middleware/upload.middleware.js";

const router = express.Router();

router.post("/chat", agent);

router.post("/upload", uploadPDF, uploadDocument);

export default router;