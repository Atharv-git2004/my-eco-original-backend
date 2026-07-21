// const mongoose = require("mongoose");
// const bcrypt = require("bcryptjs");

// const userSchema = new mongoose.Schema(
//   {
//     userName: {
//       type: String,
//       required: [true, "User name is required"],
//       trim: true,
//     },
//     email: {
//       type: String,
//       required: [true, "Email is required"],
//       unique: true,
//       trim: true,
//       lowercase: true,
//       match: [
//         /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
//         "Please provide a valid email address",
//       ],
//     },
//     password: {
//       type: String,
//       required: function () {
//         return !this.googleId;
//       },
//     },
//     googleId: {
//       type: String,
//       default: null,
//     },
//     picture: {
//       type: String,
//       default: "",
//     },
//     role: {
//       type: String,
//       enum: ["Admin", "Seller", "User"],
//       default: "User",
//     },
//     isActive: {
//       type: Boolean,
//       default: true,
//     },
//   },
//   { timestamps: true }
// );

// /**
//  * 🔒 PASSWORD HASHING
//  */
// userSchema.pre("save", async function (next) {
//   if (!this.isModified("password")) return next();

//   if (this.googleId && !this.password) return next();

//   try {
//     const salt = await bcrypt.genSalt(10);
//     this.password = await bcrypt.hash(this.password, salt);
//     next();
//   } catch (error) {
//     next(error);
//   }
// });

// /**
//  * 🔑 PASSWORD MATCH
//  */
// userSchema.methods.matchPassword = async function (enteredPassword) {
//   if (!this.password) return false;
//   return await bcrypt.compare(enteredPassword, this.password);
// };

// module.exports = mongoose.model("User", userSchema);
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    userName: {
      type: String,
      required: [true, "User name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
      // ✅ കൂടുതൽ കൃത്യമായ ഒരു Regex ഇവിടെ നൽകുന്നു. ഇത് മിക്കവാറും എല്ലാ ഇമെയിൽ ഫോർമാറ്റുകളെയും സപ്പോർട്ട് ചെയ്യും.
      match: [
        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        "Please provide a valid email address",
      ],
    },
    password: {
      type: String,
      // ഗൂഗിൾ ലോഗിൻ അല്ലെങ്കിൽ മാത്രം പാസ്‌വേഡ് നിർബന്ധമാക്കുന്നു
      required: function () {
        return !this.googleId;
      },
    },
    googleId: {
      type: String,
      default: null,
    },
    picture: {
      type: String,
      default: "",
    },
    role: {
      type: String,
      enum: ["Admin", "Seller", "User"],
      default: "User",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

/**
 * 🔒 PASSWORD HASHING (Updated)
 */
// ❌ 'next' ഇവിടെ പാരാമീറ്റർ ആയി നൽകരുത്
userSchema.pre("save", async function () { 
  if (!this.isModified("password")) return;

  if (this.googleId && !this.password) return;

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    // ✅ 'next()' എന്ന് ഇവിടെ വിളിക്കേണ്ടതില്ല. 
    // Async ഫങ്ക്ഷൻ ആയതുകൊണ്ട് ഇത് ഓട്ടോമാറ്റിക്കായി അടുത്ത സ്റ്റെപ്പിലേക്ക് പോകും.
  } catch (error) {
    throw error; // എറർ ഉണ്ടെങ്കിൽ അത് കൺട്രോളറിലെ catch ബ്ലോക്കിലേക്ക് പോകും
  }
});

/**
 * 🔑 PASSWORD MATCH (ലോഗിൻ ചെയ്യുമ്പോൾ പാസ്‌വേഡ് ശരിയാണോ എന്ന് പരിശോധിക്കാൻ)
 */
userSchema.methods.matchPassword = async function (enteredPassword) {
  // പാസ്‌വേഡ് ഇല്ലാത്ത ഗൂഗിൾ യൂസേഴ്സ് ആണെങ്കിൽ false നൽകുക
  if (!this.password) return false;
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);