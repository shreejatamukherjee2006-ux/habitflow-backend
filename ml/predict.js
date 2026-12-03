const fs = require("fs");
const { Matrix } = require("ml-matrix");
const LogisticRegression = require("ml-logistic-regression");

// Load saved model
const modelData = JSON.parse(
  fs.readFileSync("./ml/model.json")
);

const model = LogisticRegression.load(modelData);

function predictHabit(totalCompletions, streak, dayOfWeek) {
  const input = new Matrix([[totalCompletions, streak, dayOfWeek]]);

  const prediction = model.predict(input);

  return prediction[0]; // 0 or 1
}

module.exports = predictHabit;