const express = require('express');
const fs = require('fs');
const path = require('path');


const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(__dirname));


const filePath = path.join(__dirname, 'capsules.json');

/////////////////////////////////////////////////////
// Helper Functions
/////////////////////////////////////////////////////

const readCapsules = () => {
  try {
    const data = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
};

const writeCapsules = (data) => {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
};

/////////////////////////////////////////////////////
// 1️⃣ Create Capsule
/////////////////////////////////////////////////////

app.post('/capsule', (req, res) => {
  const { message, unlockTime } = req.body;

  if (!message || !unlockTime) {
    return res.status(400).json({
      status: "error",
      message: "Message and unlockTime are required"
    });
  }

  const capsules = readCapsules();

  const newCapsule = {
    id: Date.now(),
    message,
    unlockTime: new Date(unlockTime).toISOString(),
    createdAt: new Date().toISOString()
  };

  capsules.push(newCapsule);
  writeCapsules(capsules);

  res.json({
    status: "success",
    message: "Capsule created successfully",
    capsule: newCapsule
  });
});

/////////////////////////////////////////////////////
// 2️⃣ Open Capsule
/////////////////////////////////////////////////////

app.get('/capsule/:id', (req, res) => {
  const capsuleId = parseInt(req.params.id);
  const capsules = readCapsules();

  const capsule = capsules.find(c => c.id === capsuleId);

  if (!capsule) {
    return res.status(404).json({
      status: "error",
      message: "Capsule not found"
    });
  }

  const currentTime = new Date();
  const unlockTime = new Date(capsule.unlockTime);

  // Too early
  if (currentTime < unlockTime) {
    return res.status(403).json({
      status: "error",
      message: "⏳ Too early! This capsule is still locked."
    });
  }

  // Expire after 24 hours
  const expiryTime = new Date(unlockTime);
  expiryTime.setHours(expiryTime.getHours() + 24);

  if (currentTime > expiryTime) {
    return res.status(403).json({
      status: "error",
      message: "⚠️ This capsule has expired."
    });
  }

  res.json({
    status: "success",
    message: "🎉 Capsule opened successfully!",
    data: capsule.message
  });
});

/////////////////////////////////////////////////////

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
