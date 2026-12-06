import React, { useEffect, useState } from "react";
import {
  getCourseContent,
  getCourseProgress,
  markLessonComplete,
} from "../services/contentService";

const COURSE_ID = 1;
const LEARNER_ID = 100;

function CourseContentPage() {
  const [modules, setModules] = useState([]);
  const [progressData, setProgressData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [content, progress] = await Promise.all([
        getCourseContent(COURSE_ID),
        getCourseProgress(LEARNER_ID, COURSE_ID),
      ]);

      setModules(content);
      setProgressData(progress);
    } catch (err) {
      setError(err.message || "Something went wrong while loading data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleMarkComplete = async (lessonId) => {
    try {
      setActionLoading(true);
      setError("");

      await markLessonComplete(LEARNER_ID, lessonId);
      await loadData();
    } catch (err) {
      setError(err.message || "Failed to update lesson.");
    } finally {
      setActionLoading(false);
    }
  };

  const findLessonProgress = (lessonId) => {
    if (!progressData || !progressData.lessonProgress) {
      return null;
    }

    return progressData.lessonProgress.find(
      (progress) => progress.lessonId === lessonId
    );
  };

  if (loading) {
    return <div style={styles.message}>Loading course content...</div>;
  }

  if (error) {
    return <div style={styles.error}>{error}</div>;
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>Course Content</h1>

      {progressData && (
        <div style={styles.progressSummary}>
          <h2 style={styles.sectionTitle}>Course Progress</h2>
          <p>
            <strong>Completion:</strong> {progressData.completionPercent}%
          </p>
          <p>
            <strong>Status:</strong>{" "}
            {progressData.completed ? "Completed" : "In Progress"}
          </p>
        </div>
      )}

      {modules.length === 0 ? (
        <p style={styles.message}>No modules available.</p>
      ) : (
        modules.map((module) => (
          <div key={module.id} style={styles.moduleCard}>
            <h2 style={styles.moduleTitle}>
              {module.position}. {module.title}
            </h2>
            <p style={styles.moduleDescription}>{module.description}</p>

            {!module.lessons || module.lessons.length === 0 ? (
              <p style={styles.message}>No lessons in this module.</p>
            ) : (
              module.lessons.map((lesson) => {
                const lessonProgress = findLessonProgress(lesson.id);

                return (
                  <div key={lesson.id} style={styles.lessonCard}>
                    <div style={styles.lessonHeader}>
                      <div>
                        <h3 style={styles.lessonTitle}>
                          {lesson.position}. {lesson.title}
                        </h3>
                        <p style={styles.lessonDescription}>
                          {lesson.description}
                        </p>
                        <p style={styles.lessonMeta}>
                          {lesson.required ? "Required" : "Optional"}
                        </p>
                      </div>

                      <div style={styles.lessonActions}>
                        <p style={styles.lessonStatus}>
                          Status:{" "}
                          {lessonProgress
                            ? lessonProgress.status
                            : "NOT_STARTED"}
                        </p>
                        <p style={styles.lessonStatus}>
                          Progress:{" "}
                          {lessonProgress
                            ? lessonProgress.progressPercent
                            : 0}
                          %
                        </p>

                        <button
                          style={styles.button}
                          onClick={() => handleMarkComplete(lesson.id)}
                          disabled={
                            actionLoading ||
                            lessonProgress?.status === "COMPLETED"
                          }
                        >
                          {lessonProgress?.status === "COMPLETED"
                            ? "Completed"
                            : "Mark Complete"}
                        </button>
                      </div>
                    </div>

                    {lesson.resources && lesson.resources.length > 0 && (
                      <div style={styles.resourcesSection}>
                        <h4 style={styles.resourcesTitle}>Resources</h4>
                        <ul style={styles.resourceList}>
                          {lesson.resources.map((resource) => (
                            <li key={resource.id} style={styles.resourceItem}>
                              <strong>{resource.title}</strong> (
                              {resource.resourceType}){" "}
                              {resource.resourceUrl && (
                                <a
                                  href={resource.resourceUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  Open Resource
                                </a>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        ))
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: "950px",
    margin: "0 auto",
    padding: "2rem",
    fontFamily: "Arial, sans-serif",
    background: "linear-gradient(to bottom, #f0fbff, #e6faff)",
    minHeight: "100vh",
  },
  heading: {
    marginBottom: "1.5rem",
    color: "#0f172a",
    fontSize: "2rem",
    borderBottom: "3px solid #38bdf8",
    display: "inline-block",
    paddingBottom: "0.4rem",
  },
  sectionTitle: {
    marginBottom: "0.5rem",
    color: "#155e75",
  },
  progressSummary: {
    backgroundColor: "#ecfeff",
    padding: "1rem 1.25rem",
    borderRadius: "12px",
    marginBottom: "2rem",
    border: "1px solid #bae6fd",
    boxShadow: "0 4px 12px rgba(14, 116, 144, 0.08)",
  },
  moduleCard: {
    border: "1px solid #bae6fd",
    borderRadius: "14px",
    padding: "1.25rem",
    marginBottom: "1.5rem",
    backgroundColor: "#ffffff",
    boxShadow: "0 4px 12px rgba(56, 189, 248, 0.08)",
  },
  moduleTitle: {
    marginBottom: "0.5rem",
    color: "#0369a1",
    fontSize: "1.3rem",
  },
  moduleDescription: {
    color: "#475569",
    marginBottom: "1rem",
	whiteSpace: "pre-wrap",
  },
  lessonCard: {
    borderTop: "1px solid #dbeafe",
    paddingTop: "1rem",
    marginTop: "1rem",
  },
  lessonHeader: {
    display: "flex",
    justifyContent: "space-between",
    gap: "1rem",
    alignItems: "flex-start",
  },
  lessonTitle: {
    marginBottom: "0.25rem",
    color: "#0f172a",
    fontSize: "1.05rem",
  },
  lessonDescription: {
    marginBottom: "0.5rem",
    color: "#475569",
	whiteSpace: "pre-wrap",
  },
  lessonMeta: {
    fontSize: "0.9rem",
    color: "#0ea5e9",
    fontWeight: "bold",
  },
  lessonActions: {
    minWidth: "180px",
    textAlign: "right",
    backgroundColor: "#f0f9ff",
    padding: "0.75rem",
    borderRadius: "10px",
    border: "1px solid #e0f2fe",
  },
  lessonStatus: {
    marginBottom: "0.25rem",
    fontSize: "0.95rem",
    color: "#155e75",
  },
  button: {
    marginTop: "0.5rem",
    padding: "0.6rem 0.9rem",
    border: "none",
    borderRadius: "8px",
    background: "linear-gradient(to right, #38bdf8, #06b6d4)",
    color: "#ffffff",
    cursor: "pointer",
    fontWeight: "bold",
    boxShadow: "0 4px 10px rgba(6, 182, 212, 0.2)",
  },
  resourcesSection: {
    marginTop: "1rem",
    backgroundColor: "#f0fdff",
    padding: "0.85rem",
    borderRadius: "8px",
    border: "1px solid #cffafe",
  },
  resourcesTitle: {
    marginBottom: "0.5rem",
    color: "#0c4a6e",
  },
  resourceList: {
    paddingLeft: "1.2rem",
  },
  resourceItem: {
    marginBottom: "0.5rem",
    color: "#334155",
  },
  message: {
    padding: "2rem",
    textAlign: "center",
    color: "#155e75",
  },
  error: {
    color: "#b91c1c",
    backgroundColor: "#fef2f2",
    padding: "1rem",
    borderRadius: "8px",
    textAlign: "center",
    border: "1px solid #fecaca",
  },
};

export default CourseContentPage;