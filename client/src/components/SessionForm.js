 import React, { useState, useEffect } from "react";
import api from "../service/apiService";

function SessionForm({ editingSession, onSessionSaved }) {

    const [formData, setFormData] = useState({
        subject: "",
        topic: "",
        studyDate: "",
        duration: "",
        reminderTime: ""
    });

    const [message, setMessage] = useState("");

    useEffect(() => {
        if (editingSession) {
            setFormData({
                subject: editingSession.subject,
                topic: editingSession.topic,
                studyDate: editingSession.studyDate.split("T")[0],
                duration: editingSession.duration,
                reminderTime: editingSession.reminderTime
            });
        }
    }, [editingSession]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const token = localStorage.getItem("token");

            const config = {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            };

            if (editingSession) {
                await api.put(
                    `/sessions/${editingSession._id}`,
                    formData,
                    config
                );
                setMessage("Study session updated successfully");
            } else {
                await api.post("/sessions", formData, config);
                setMessage("Study session added successfully");
            }

            setFormData({
                subject: "",
                topic: "",
                studyDate: "",
                duration: "",
                reminderTime: ""
            });

            onSessionSaved();

        } catch (error) {
            setMessage(
                error.response?.data?.message || "Something went wrong"
            );
        }
    };

    return (
        <div className="atelier-form-wrapper">

            <form
    className="atelier-session-form"
    onSubmit={handleSubmit}
    onInvalidCapture={(e) =>
        e.target.setCustomValidity("Please fill the fields.")
    }
    onChangeCapture={(e) =>
        e.target.setCustomValidity("")
    }
>
                <div className="form-grid">

                    <div className="form-field">
                        <label>SUBJECT</label>
                        <input
                            type="text"
                            name="subject"
                            placeholder="e.g. Computer Science"
                            value={formData.subject}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-field">
                        <label>TOPIC</label>
                        <input
                            type="text"
                            name="topic"
                            placeholder="What will you explore?"
                            value={formData.topic}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-field">
                        <label>STUDY DATE</label>
                        <input
                            type="date"
                            name="studyDate"
                            value={formData.studyDate}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-field">
                        <label>DURATION</label>
                        <div className="input-with-unit">
                            <input
                                type="number"
                                name="duration"
                                placeholder="45"
                                min="1"
                                value={formData.duration}
                                onChange={handleChange}
                                required
                            />
                            <span>MIN</span>
                        </div>
                    </div>

                    <div className="form-field">
                        <label>REMINDER TIME</label>
                        <input
                            type="time"
                            name="reminderTime"
                            value={formData.reminderTime}
                            onChange={handleChange}
                            required
                        />
                    </div>

                </div>

                <div className="form-bottom">

                    <button type="submit" className="atelier-submit">
                        {editingSession
                            ? "Save Changes ↗"
                            : "Create Study Session ↗"}
                    </button>

                </div>

            </form>

            {message && (
                <p className="form-message">{message}</p>
            )}

        </div>
    );
}

export default SessionForm;