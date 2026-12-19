const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("CampusDrive API is running!");
});

app.get("/health", (req, res) => {
    res.status(200).json({
        status: "healthy",
        project: "CampusDrive",
        problem: 3
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});