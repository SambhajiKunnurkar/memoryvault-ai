import express from "express";
import Memory from "../models/Memory.js";
import protect from "../middleware/authMiddleware.js";
import { analyzeMemoryWithAI, searchMemoriesWithAI } from "../utils/aiHelper.js";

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


export default router;