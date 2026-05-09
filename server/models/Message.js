const mongoose = require("mongoose");

const MessageSchema = new mongoose.Schema({
  from:String,
  to:String,
  text:String,
  image:String,
  audio:String,
  location:Object,
  time:Date,
  status:String
});

module.exports = mongoose.model("Message", MessageSchema);