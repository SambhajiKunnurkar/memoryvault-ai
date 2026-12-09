import express from "express";
import Memory from "../models/Memory.js";
import protect from "../middleware/authMiddleware.js";
import {
  analyzeMemoryWithAI,
  searchMemoriesWithAI,
  summarizeMemoryWithAI,
} from "../utils/aiHelper.js";
import upload from "../middleware/uploadMiddleware.js";
import cloudinary from "../config/cloudinary.js";
import { extractTextFromImage } from "../utils/ocrHelper.js";

const router = express.Router();

// @route   GET /api/memories
// @desc    Get all memories for the logged-in user
router.get("/", protect, async (req, res) => {
  try {
    const memories = await Memory.find({ user: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(memories);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// @route   POST /api/memories
// @desc    Create a new text or link memory with AI categorization & tags
router.post("/", protect, async (req, res) => {
  try {
    const { title, type, content, fileUrl } = req.body;

    if (!title) {
      return res.status(400).json({ message: "Title is required" });
    }

    // Let Gemini AI categorize and tag the memory
    const aiResult = await analyzeMemoryWithAI(title, content);

    const memory = await Memory.create({
      user: req.user._id,
      title,
      type: type || "note",
      content: content || "",
      fileUrl: fileUrl || "",
      category: aiResult.category,
      tags: aiResult.tags,
    });

    res.status(201).json(memory);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// @route   DELETE /api/memories/:id
// @desc    Delete a memory
router.delete("/:id", protect, async (req, res) => {
  try {
    const memory = await Memory.findById(req.params.id);

    if (!memory) {
      return res.status(404).json({ message: "Memory not found" });
    }

    if (memory.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: "Not authorized" });
    }

    await memory.deleteOne();
    res.json({ message: "Memory deleted" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});


// @route   POST /api/memories/search
// @desc    Natural language AI search across user's memories
router.post("/search", protect, async (req, res) => {
  try {
    const { query } = req.body;
    if (!query || !query.trim()) {
      return res.status(400).json({ message: "Search query is required" });
    }

    const memories = await Memory.find({ user: req.user._id }).sort({
      createdAt: -1,
    });

    if (memories.length === 0) {
      return res.json([]);
    }

    const matchedIds = await searchMemoriesWithAI(query, memories);

    // Filter and preserve AI's relevance order
    const memoryMap = new Map(memories.map((m) => [m._id.toString(), m]));
    const results = matchedIds
      .map((id) => memoryMap.get(id))
      .filter(Boolean);

    res.json(results);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});




// @route   POST /api/memories/upload
// @desc    Upload a file (image, PDF, doc, audio) to Cloudinary and save memory
router.post("/upload", protect, upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const { title, content } = req.body;
    const memoryTitle = title || req.file.originalname;

    // Upload buffer to Cloudinary
    const uploadResult = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "memoryvault",
          resource_type: "auto", // Supports images, PDFs, audio, raw files
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      stream.end(req.file.buffer);
    });

    // Determine memory type from file mimetype
    // Determine memory type from file mimetype
    let fileType = "doc";
    if (req.file.mimetype.startsWith("image/")) fileType = "image";
    else if (req.file.mimetype === "application/pdf") fileType = "pdf";
    else if (req.file.mimetype.startsWith("audio/")) fileType = "voice";

    // If it's an image, extract text using Tesseract OCR
    let finalContent = content || "";
    if (fileType === "image") {
      const ocrText = await extractTextFromImage(req.file.buffer);
      if (ocrText) {
        finalContent = finalContent
          ? `${finalContent}\n\n[Extracted Text]:\n${ocrText}`
          : ocrText;
      }
    }

    // Auto-categorize and tag with Gemini AI using title + extracted text
    const aiResult = await analyzeMemoryWithAI(memoryTitle, finalContent);

    const memory = await Memory.create({
      user: req.user._id,
      title: memoryTitle,
      type: fileType,
      content: finalContent,
      fileUrl: uploadResult.secure_url,
      category: aiResult.category,
      tags: aiResult.tags,
    });

    res.status(201).json(memory);
  } catch (error) {
    console.error("Upload Error:", error);
    res.status(500).json({ message: "File upload failed", error: error.message });
  }
});

// @route   POST /api/memories/:id/summarize
// @desc    Generate AI summary, key points, and action items for a memory
router.post("/:id/summarize", protect, async (req, res) => {
  try {
    const memory = await Memory.findById(req.params.id);

    if (!memory) {
      return res.status(404).json({ message: "Memory not found" });
    }

    if (memory.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: "Not authorized" });
    }

    const aiSummary = await summarizeMemoryWithAI(
      memory.title,
      memory.content
    );

    memory.summary = aiSummary.summary;
    memory.keyPoints = aiSummary.keyPoints;
    memory.actionItems = aiSummary.actionItems;
    await memory.save();

    res.json(memory);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// @route   PATCH /api/memories/:id/toggle
// @desc    Toggle favorite or bookmark status
router.patch("/:id/toggle", protect, async (req, res) => {
  try {
    const { field } = req.body; // "isFavorite" or "isBookmarked"
    if (!["isFavorite", "isBookmarked"].includes(field)) {
      return res.status(400).json({ message: "Invalid field" });
    }

    const memory = await Memory.findById(req.params.id);
    if (!memory) {
      return res.status(404).json({ message: "Memory not found" });
    }

    if (memory.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: "Not authorized" });
    }

    memory[field] = !memory[field];
    await memory.save();

    res.json(memory);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});


export default router;