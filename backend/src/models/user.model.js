const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, select: false },
  role: { 
    type: String, 
    enum: ["Admin", "Team Leader", "Client", "Employee", "Testing"], 
    default: "Employee" 
  },
  createdAt: { type: Date, default: Date.now }
});

//  PASSWORD HASHING: Runs before saving user
userSchema.pre("save", async function() {
  if (!this.isModified("password")) return ;
  this.password = await bcrypt.hash(this.password, 12);
  
});

//  METHOD: Check if password is correct
userSchema.methods.comparePassword = async function(candidatePassword, userPassword) {
  return await bcrypt.compare(candidatePassword, userPassword);
};

module.exports = mongoose.model("User", userSchema);