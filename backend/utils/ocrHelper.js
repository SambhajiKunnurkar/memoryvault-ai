import Tesseract from "tesseract.js";

export const extractTextFromImage = async (imageBuffer) => {
  try {
    const {
      data: { text },
    } = await Tesseract.recognize(imageBuffer, "eng");
    return text.trim();
  } catch (error) {
    console.error("OCR Error:", error.message);
    return "";
  }
};