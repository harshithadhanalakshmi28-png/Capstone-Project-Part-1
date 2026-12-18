import React from "react";
import api from "../service/apiService";

function SessionList({ sessions, onSessionUpdated, onEdit }) {

    const getTokenConfig = () => ({
        headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
        }
    });

    const handleStatus = async (id, status) => {
        try {
            await api.patch(
                `/sessions/${id}/status`,
                { status },
                getTokenConfig()
            );

            onSessionUpdated();

        } catch (error) {
            alert(error.response?.data?.message || "Status update failed");
        }
    };

    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this study session?"
        );

        if (!confirmDelete) return;

        try {
            await api.delete(`/sessions/${id}`, getTokenConfig());
            onSessionUpdated();

        } catch (error) {
            alert(error.response?.data?.message || "Delete failed");
        }
    };

    return (
        <div className="session-collection">

            {sessions.length === 0 ? (

                <div className="session-empty">
                    <h3>No study sessions found.</h3>
                    <p>Add a study session to get started.</p>
                </div>

            ) : (

                <div className="session-grid">

                    {sessions.map((session, index) => (

                        <article
                            className="session-card"
                            key={session._id}
                        >

                            <div className="session-card-header">

                                <span className="session-index">
                                    SESSION {String(index + 1).padStart(2, "0")}
                                </span>

                                <span className={`session-status ${
                                    session.status === "Completed"
                                        ? "status-completed"
                                        : "status-pending"
                                }`}>
                                    {session.status}
                                </span>

                            </div>

                            <div className="session-card-content">

                                <h3>{session.subject}</h3>

                                <p className="session-topic">
                                    {session.topic}
                                </p>

                            </div>

                            <div className="session-details">

                                <div className="detail-item">
                                    <span className="detail-icon">◷</span>
                                    <div>
                                        <small>DURATION</small>
                                        <p>{session.duration} minutes</p>
                                    </div>
                                </div>

                                <div className="detail-item">
                                    <span className="detail-icon">▦</span>
                                    <div>
                                        <small>STUDY DATE</small>
                                        <p>
                                            {new Date(session.studyDate)
                                                .toLocaleDateString("en-GB")}
                                        </p>
                                    </div>
                                </div>

                                <div className="detail-item">
                                    <span className="detail-icon">◉</span>
                                    <div>
                                        <small>REMINDER</small>
                                        <p>{session.reminderTime}</p>
                                    </div>
                                </div>

                            </div>

                            <div className="session-actions">

                                <button
                                    className="session-edit"
                                    onClick={() => onEdit(session)}
                                >
                                    Edit ↗
                                </button>

                                <button
                                    className="session-toggle"
                                    onClick={() => handleStatus(
                                        session._id,
                                        session.status === "Pending"
                                            ? "Completed"
                                            : "Pending"
                                    )}
                                >
                                    {session.status === "Pending"
                                        ? "✓ Complete"
                                        : "↺ Reopen"}
                                </button>

                                <button
                                    className="session-delete"
                                    onClick={() => handleDelete(session._id)}
                                >
                                    Delete
                                </button>

                            </div>

                        </article>

                    ))}

                </div>

            )}

        </div>
    );
}

export default SessionList;