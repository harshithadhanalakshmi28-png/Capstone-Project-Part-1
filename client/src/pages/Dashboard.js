 
import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import api from "../service/apiService";
import Navbar from "../components/Navbar";
import SessionForm from "../components/SessionForm";
import SessionList from "../components/SessionList";

function Dashboard() {
    const navigate = useNavigate();

    const [sessions, setSessions] = useState([]);
    const [todaySessions, setTodaySessions] = useState([]);
    const [progress, setProgress] = useState({});
    const [editingSession, setEditingSession] = useState(null);
    const [message, setMessage] = useState("");

    const [notificationsEnabled, setNotificationsEnabled] = useState(
        "Notification" in window &&
        Notification.permission === "granted"
    );

    const notifiedReminders = useRef(new Set());

    const token = localStorage.getItem("token");

    // Enable browser notifications
    const enableNotifications = async () => {
        if (!("Notification" in window)) {
            alert("Your browser does not support notifications.");
            return;
        }

        const permission = await Notification.requestPermission();

        if (permission === "granted") {
            setNotificationsEnabled(true);
            alert("Study reminders enabled successfully!");
        } else {
            setNotificationsEnabled(false);
            alert("Please allow notifications in your browser settings.");
        }
    };

    // Fetch dashboard data
    const fetchDashboard = useCallback(async () => {
        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            };

            const [
                sessionResponse,
                todayResponse,
                progressResponse
            ] = await Promise.all([
                api.get("/sessions", config),
                api.get("/dashboard/today", config),
                api.get("/dashboard/progress", config)
            ]);

            setSessions(sessionResponse.data.sessions || []);
            setTodaySessions(todayResponse.data.sessions || []);
            setProgress(progressResponse.data);

            setMessage("");

        } catch (error) {
            setMessage("Unable to load dashboard");
        }
    }, [token]);

    // Initial dashboard loading
    useEffect(() => {
        if (!token) {
            navigate("/login");
        } else {
            fetchDashboard();
        }
    }, [token, navigate, fetchDashboard]);

    // Check study reminders
    useEffect(() => {
        if (!notificationsEnabled) return;

        const checkReminders = () => {
            const now = new Date();

            const currentTime =
                String(now.getHours()).padStart(2, "0") +
                ":" +
                String(now.getMinutes()).padStart(2, "0");

            const isToday = (date) => {
                const sessionDate = new Date(date);

                return (
                    sessionDate.getFullYear() === now.getFullYear() &&
                    sessionDate.getMonth() === now.getMonth() &&
                    sessionDate.getDate() === now.getDate()
                );
            };

            todaySessions.forEach((session) => {
                const reminderId =
                    `${session._id}-${session.studyDate}-${session.reminderTime}`;

                if (
                    session.status === "Pending" &&
                    isToday(session.studyDate) &&
                    session.reminderTime === currentTime &&
                    !notifiedReminders.current.has(reminderId)
                ) {
                    new Notification("Study Reminder", {
                        body: `Time to study ${session.subject}: ${session.topic}`
                    });

                    notifiedReminders.current.add(reminderId);
                }
            });
        };

        checkReminders();

        const reminderInterval = setInterval(
            checkReminders,
            15000
        );

        return () => clearInterval(reminderInterval);

    }, [notificationsEnabled, todaySessions]);

    // Edit session
    const handleEdit = (session) => {
        setEditingSession(session);
    };

    // Save session
    const handleSessionSaved = () => {
        setEditingSession(null);
        fetchDashboard();
    };

    // Calculate completion percentage
    const completedPercentage =
        progress.totalSessions > 0
            ? Math.round(
                (progress.completedSessions / progress.totalSessions) * 100
            )
            : 0;

    // Current date
    const currentDate = new Date().toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric"
    });

    return (
        <div className="dashboard-page">

            <Navbar />

            <main className="dashboard-container">

                {/* Date Section */}

                <section className="welcome-section">

                    <div className="date-card">
                        <span className="date-icon">✦</span>
                        <p>{currentDate}</p>
                    </div>

                </section>

                {/* Progress Overview */}

                <section className="progress-section">

                    <div className="section-heading">
                        <div>
                            <p className="section-eyebrow">
                                YOUR PERFORMANCE
                            </p>
                            <h2>Daily Overview</h2>
                        </div>

                        <span className="overview-badge">
                            TODAY'S PROGRESS
                        </span>
                    </div>

                    <div className="stats-grid">

                        <div className="stat-card total-card">
                            <span className="stat-icon">◈</span>
                            <p>Total Sessions</p>
                            <h3>{progress.totalSessions || 0}</h3>
                            <span className="stat-caption">
                                Planned for today
                            </span>
                        </div>

                        <div className="stat-card completed-card">
                            <span className="stat-icon">✓</span>
                            <p>Completed</p>
                            <h3>{progress.completedSessions || 0}</h3>
                            <span className="stat-caption">
                                Sessions finished
                            </span>
                        </div>

                        <div className="stat-card pending-card">
                            <span className="stat-icon">◷</span>
                            <p>Pending</p>
                            <h3>{progress.pendingSessions || 0}</h3>
                            <span className="stat-caption">
                                Still on your list
                            </span>
                        </div>

                        <div className="stat-card minutes-card">
                            <span className="stat-icon">⌁</span>
                            <p>Study Minutes</p>
                            <h3>{progress.totalMinutesCompleted || 0}</h3>
                            <span className="stat-caption">
                                Minutes completed
                            </span>
                        </div>

                    </div>

                    <div className="completion-panel">

                        <div className="completion-info">
                            <div>
                                <p className="section-eyebrow">
                                    DAILY ACHIEVEMENT
                                </p>
                                <h3>Your consistency matters.</h3>
                            </div>

                            <strong>{completedPercentage}%</strong>
                        </div>

                        <div className="progress-track">
                            <div
                                className="progress-fill"
                                style={{
                                    width: `${completedPercentage}%`
                                }}
                            ></div>
                        </div>

                        <p className="progress-caption">
                            {progress.completedSessions || 0} of{" "}
                            {progress.totalSessions || 0} sessions completed
                        </p>

                    </div>

                </section>

                {/* Today's Sessions */}

                <section className="today-section">

                    <div className="section-heading">
                        <div>
                            <h2>Today's Schedule</h2>
                        </div>

                        <div>
                            <button
                                type="button"
                                onClick={enableNotifications}
                                disabled={notificationsEnabled}
                            >
                                {notificationsEnabled
                                    ? "✓ Reminders Enabled"
                                    : "Enable Reminders"}
                            </button>

                            <span className="session-count">
                                {todaySessions.length} SESSIONS
                            </span>
                        </div>
                    </div>

                    {todaySessions.length === 0 ? (

                        <div className="empty-state">
                            <span className="empty-icon">✧</span>
                            <h3>A fresh page awaits.</h3>
                            <p>
                                No study sessions scheduled for today.
                                Add one and make your day productive.
                            </p>
                        </div>

                    ) : (

                        <div className="today-grid">

                            {todaySessions.map((session) => (

                                <div
                                    className="today-card"
                                    key={session._id}
                                >

                                    <div className="today-card-top">
                                        <span className="subject-symbol">
                                            ✦
                                        </span>

                                        <span
                                            className={`reminder-label ${
                                                (session.reminderLabel || "Upcoming")
                                                    .toLowerCase()
                                                    .replace(" ", "-")
                                            }`}
                                        >
                                            {session.reminderLabel ||
                                                session.status}
                                        </span>
                                    </div>

                                    <h3>{session.subject}</h3>

                                    <p className="today-topic">
                                        {session.topic}
                                    </p>

                                    <div className="today-card-footer">
                                        <span>
                                            ◷ {session.reminderTime}
                                        </span>
                                        <span>{session.status}</span>
                                    </div>

                                </div>

                            ))}

                        </div>

                    )}

                </section>

                {/* Add or Edit Session */}

                <section className="planner-section">

                    <div className="section-heading">
                        <div>
                            <h2>Study Session</h2>
                        </div>
                    </div>

                    <SessionForm
                        editingSession={editingSession}
                        onSessionSaved={handleSessionSaved}
                    />

                </section>

                {/* All Study Sessions */}

                <section className="all-sessions-section">

                    <div className="section-heading">
                        <div>
                            <h2>My Study Sessions</h2>
                        </div>

                        <span className="session-count">
                            {sessions.length} TOTAL
                        </span>
                    </div>

                    <SessionList
                        sessions={sessions}
                        onSessionUpdated={fetchDashboard}
                        onEdit={handleEdit}
                    />

                </section>

                {message && (
                    <p className="dashboard-message">{message}</p>
                )}

            </main>

        </div>
    );
}

export default Dashboard;
