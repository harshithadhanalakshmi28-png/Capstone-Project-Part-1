 // Initialize Express
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

// Initialize the application
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());

const corsOption = {
    origin: [
        "http://localhost:3000",
        "https://capstone-project-1-mppvo4ps9-smart-study-planner7.vercel.app",
        "https://capstone-project-part-1.vercel.app"
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"]
};

app.use(cors(corsOption));
// Welcome Route
app.get("/", (req, res) => {
    res.json({
        message: "Welcome to Smart Study Planner Backend!",
        status: "Server is running"
    });
});

// User Schema
const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true
    }
});

// User Model
const User = mongoose.model("User", userSchema);


// Study Session Schema
const studySessionSchema = new mongoose.Schema({
    subject: {
        type: String,
        required: true
    },
    topic: {
        type: String,
        required: true
    },
    studyDate: {
        type: Date,
        required: true
    },
    duration: {
        type: Number,
        required: true,
        min: 1
    },
    reminderTime: {
        type: String,
        required: true,
        match: /^([01]\d|2[0-3]):([0-5]\d)$/
    },
    status: {
        type: String,
        enum: ["Pending", "Completed"],
        default: "Pending"
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
},
{ timestamps: true });

// Study Session Model
const StudySession = mongoose.model("StudySession", studySessionSchema);


// Authentication Middleware
const verifyToken = (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];

        if (!token) {
            return res.status(401).json({
                message: "Access denied. No token provided"
            });
        }

        const verified = jwt.verify(token, process.env.JWT_SECRET);

        req.userId = verified.userId;

        next();

    } catch (error) {
        res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};


// Student Registration API
app.post("/auth/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Check whether all fields are provided
        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Please provide name, email and password"
            });
        }

        // Check whether the email already exists
        const existingUser = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (existingUser) {
            return res.status(400).json({
                message: "Email already registered"
            });
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create a new user
        const newUser = new User({
            name,
            email: email.trim().toLowerCase(),
            password: hashedPassword
        });

        // Save user in MongoDB
        await newUser.save();

        res.status(201).json({
            message: "Registration successful",
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Registration failed",
            error: error.message
        });
    }
});


// Student Login API
app.post("/auth/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check whether email and password are provided
        if (!email || !password) {
            return res.status(400).json({
                message: "Please provide email and password"
            });
        }

        // Find user using email
        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(400).json({
                message: "Invalid email or password"
            });
        }

        // Compare entered password with hashed password
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(400).json({
                message: "Invalid email or password"
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Login failed",
            error: error.message
        });
    }
});


// Add Study Session API
app.post("/sessions", verifyToken, async (req, res) => {
    try {
        const {
            subject,
            topic,
            studyDate,
            duration,
            reminderTime
        } = req.body;

        const newSession = new StudySession({
            subject,
            topic,
            studyDate,
            duration,
            reminderTime,
            user: req.userId
        });

        await newSession.save();

        res.status(201).json({
            message: "Study session added successfully",
            session: newSession
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to add study session",
            error: error.message
        });
    }
});


// Get All Study Sessions API
app.get("/sessions", verifyToken, async (req, res) => {
    try {
        const sessions = await StudySession.find({
            user: req.userId
        }).sort({ studyDate: 1 });

        res.status(200).json({
            message: "Study sessions fetched successfully",
            sessions
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch study sessions",
            error: error.message
        });
    }
});


// Get Single Study Session API
app.get("/sessions/:id", verifyToken, async (req, res) => {
    try {
        const session = await StudySession.findOne({
            _id: req.params.id,
            user: req.userId
        });

        if (!session) {
            return res.status(404).json({
                message: "Study session not found"
            });
        }

        res.status(200).json({
            message: "Study session fetched successfully",
            session
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch study session",
            error: error.message
        });
    }
});


// Update Study Session API
app.put("/sessions/:id", verifyToken, async (req, res) => {
    try {
        const updatedSession = await StudySession.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.userId
            },
            {
                subject: req.body.subject,
                topic: req.body.topic,
                studyDate: req.body.studyDate,
                duration: req.body.duration,
                reminderTime: req.body.reminderTime
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedSession) {
            return res.status(404).json({
                message: "Study session not found"
            });
        }

        res.status(200).json({
            message: "Study session updated successfully",
            session: updatedSession
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to update study session",
            error: error.message
        });
    }
});


// Delete Study Session API
app.delete("/sessions/:id", verifyToken, async (req, res) => {
    try {
        const deletedSession = await StudySession.findOneAndDelete({
            _id: req.params.id,
            user: req.userId
        });

        if (!deletedSession) {
            return res.status(404).json({
                message: "Study session not found"
            });
        }

        res.status(200).json({
            message: "Study session deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to delete study session",
            error: error.message
        });
    }
});


// Update Study Session Status API
app.patch("/sessions/:id/status", verifyToken, async (req, res) => {
    try {
        const { status } = req.body;

        if (!["Pending", "Completed"].includes(status)) {
            return res.status(400).json({
                message: "Invalid status"
            });
        }

        const updatedSession = await StudySession.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.userId
            },
            { status },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedSession) {
            return res.status(404).json({
                message: "Study session not found"
            });
        }

        res.status(200).json({
            message: "Study session status updated successfully",
            session: updatedSession
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to update status",
            error: error.message
        });
    }
});

// Today's Study Sessions Dashboard API
app.get("/dashboard/today", verifyToken, async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const sessions = await StudySession.find({
            user: req.userId,
            studyDate: {
                $gte: today,
                $lt: tomorrow
            }
        }).sort({ reminderTime: 1 });

        const currentTime = new Date().toTimeString().slice(0, 5);

        const todaySessions = sessions.map((session) => {
            let reminderLabel = "Upcoming";

            if (session.status === "Completed") {
                reminderLabel = "Completed";
            } else if (session.reminderTime < currentTime) {
                reminderLabel = "Overdue";
            } else if (session.reminderTime === currentTime) {
                reminderLabel = "Due Now";
            }

            return {
                ...session.toObject(),
                reminderLabel
            };
        });

        res.status(200).json({
            message: "Today's study sessions fetched successfully",
            totalSessions: todaySessions.length,
            sessions: todaySessions
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch today's sessions",
            error: error.message
        });
    }
});

// Daily Study Progress Dashboard API
app.get("/dashboard/progress", verifyToken, async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const sessions = await StudySession.find({
            user: req.userId,
            studyDate: {
                $gte: today,
                $lt: tomorrow
            }
        });

        const totalSessions = sessions.length;

        const completedSessions = sessions.filter(
            session => session.status === "Completed"
        );

        const completedCount = completedSessions.length;

        const pendingCount = totalSessions - completedCount;

        const totalMinutesCompleted = completedSessions.reduce(
            (total, session) => total + session.duration,
            0
        );

        res.status(200).json({
            message: "Daily progress fetched successfully",
            totalSessions,
            completedSessions: completedCount,
            pendingSessions: pendingCount,
            totalMinutesCompleted
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch daily progress",
            error: error.message
        });
    }
});


// Connect MongoDB and start server
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected successfully!");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.log("MongoDB connection error:", error);
    });