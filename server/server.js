import express from "express";
import multer from "multer";
import cors from "cors";

const app = express();
const PORT = 3000;

app.use(cors());

const storage = multer.memoryStorage();
const upload = multer({ storage });

let images = [];

app.get("/", (req, res) => {
  res.send("Hello from node.js server!");
});

app.post("/upload", upload.single("image"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });

  if (!["image/jpeg", "image/png"].includes(req.file.mimetype)) {
    return res.status(400).json({ error: "Only JPEG/PNG allowed" });
  }

  if (req.file.size > 3 * 1024 * 1024) {
    return res.status(400).json({ error: "File too large (max 3MB)" });
  }

  const newImage = {
    id: Date.now().toString(),
    filename: req.file.originalname,
    mimetype: req.file.mimetype,
    data: req.file.buffer,
  };

  images.push(newImage);

  res.json({ id: newImage.id });
});

app.get("/images", (req, res) => {
  const list = images.map(img => ({
    id: img.id,
    filename: img.filename,
    mimetype: img.mimetype,
  }));
  res.json(list);
});

app.get("/images/:id", (req, res) => {
  const image = images.find(i => i.id === req.params.id);
  if (!image) return res.status(404).send("Not found");

  res.set("Content-Type", image.mimetype);
  res.send(image.data);
});

app.delete("/images/:id", (req, res) => {
  images = images.filter(img => img.id !== req.params.id);
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
