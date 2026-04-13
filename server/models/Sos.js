const mongoose = require("mongoose");

const sosSchema = new mongoose.Schema({
  contacts: [
    {
      name: String,
      number: String
    }
  ],
  location: String,
  time: String
});

module.exports = mongoose.model("Sos", sosSchema);