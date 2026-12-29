const express = require("express");
const monitoringRoutes = require("./routes/monitoringRoutes");
const authRoutes = require("./routes/authRoutes");
const errorMiddleware = require("./middlewares/errorMiddleware");
const endpointRoutes = require("./routes/endpointRoutes");
const app = express();

app.use(express.json());
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "WATCHWEB API is running good",
  });
});
app.use("/api/auth", authRoutes);
app.use("/api/monitoring", monitoringRoutes);
app.use(errorMiddleware);
app.use("/api/endpoints", endpointRoutes);
module.exports = app;
