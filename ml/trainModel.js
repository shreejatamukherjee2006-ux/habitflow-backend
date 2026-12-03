require("dotenv").config({ path: "../.env" });
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");
const { Matrix } = require("ml-matrix");
const LogisticRegression = require("ml-logistic-regression");
const Habit = require("../models/habit");

// Use .env — never hardcode credentials
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected for ML training"))
  .catch(err => { console.error("❌ MongoDB error:", err); process.exit(1); });

async function trainModel() {
  const habits = await Habit.find();
  console.log("Total habits found:", habits.length);

  let X = [];
  let Y = [];

  habits.forEach(habit => {
    if (!habit.completedDates || habit.completedDates.length === 0) return;

    const totalCompletions = habit.completedDates.length;

    habit.completedDates.forEach(dateStr => {
      X.push([totalCompletions, habit.streak || 0, new Date(dateStr).getDay()]);
      Y.push(1);
    });
  });

  console.log("Training samples:", X.length);

  if (X.length < 2) {
    console.log("⚠️  Not enough data to train. Complete some habits first.");
    process.exit();
  }

  const X_matrix = new Matrix(X);
  const Y_matrix = Matrix.columnVector(Y);

  const model = new LogisticRegression({ numSteps: 1000, learningRate: 0.005 });
  model.train(X_matrix, Y_matrix);

  const outputPath = path.join(__dirname, "model.json");
  fs.writeFileSync(outputPath, JSON.stringify(model.toJSON()));

  console.log("✅ Model trained and saved to ml/model.json");
  process.exit();
}

trainModel();