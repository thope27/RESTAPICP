

// Import packages
const dotenv = require("dotenv");
const express = require("express");
const mongoose = require("mongoose");
const {dbConnect} = require("./helpers/db-config")
// Import User model
const User = require("./models/users");
const { body, validationResult } = require("express-validator");

// Load environment variables
dotenv.config();



// Initialize Express app
const app = express();

// Middleware
app.use(express.json());



/*
====================================
GET ALL USERS
====================================
*/
app.get("/users", async (req, res) => {
  try {
    const users = await User.find();

    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});


const validationRules =  [
    body("name")
      .notEmpty()
      .withMessage("Name is required")
      .isLength({ min: 3 })
      .withMessage("Name must be at least 3 characters"),

    body("email")
      .isEmail()
      .withMessage("Please provide a valid email"),

    body("age")
      .isInt({ min: 1 })
      .withMessage("Age must be a positive number"),
  ]

/*
====================================
CREATE USER
====================================
*/
app.post(
  "/users", validationRules,

  async (req, res) => {
    // Check validation results
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        errors: errors.array(),
      });
    }

    try {
      const user = new User(req.body);

      const savedUser = await user.save();

      res.status(201).json({
        message: "User created successfully",
        user: savedUser,
      });
    } catch (error) {
      res.status(500).json({
        message: error.message,
      });
    }
  }
);

/*
====================================
UPDATE USER
====================================
*/
app.put(
  "/users/:id",

  [
    body("name")
      .optional()
      .isLength({ min: 3 })
      .withMessage("Name must be at least 3 characters"),

    body("email")
      .optional()
      .isEmail()
      .withMessage("Invalid email"),

    body("age")
      .optional()
      .isInt({ min: 1 })
      .withMessage("Age must be a positive number"),
  ],

  async (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        errors: errors.array(),
      });
    }

    try {
      const updatedUser = await User.findByIdAndUpdate(
        req.params.id,
        req.body,
        {
          new: true,
          runValidators: true,
        }
      );

      if (!updatedUser) {
        return res.status(404).json({
          message: "User not found",
        });
      }

      res.status(200).json(updatedUser);
    } catch (error) {
      res.status(500).json({
        message: error.message,
      });
    }
  }
);

/*
====================================
DELETE USER
====================================
*/
app.delete("/users/:id", async (req, res) => {
  try {
    const deletedUser = await User.findByIdAndDelete(
      req.params.id
    );

    if (!deletedUser) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json({
      message: "User deleted successfully",
      deletedUser,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// Start Server
const PORT = process.env.PORT || 5000;


const startServer = async () => {
  await dbConnect()
  app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
}


startServer();