import React, { useEffect, useState } from "react";
import {
  getCourseContent,
  createModule,
  addLesson,
} from "../services/contentService";

const COURSE_ID = 1;
const CREATED_BY = 1; // replace later with logged-in trainer ID if available

function TrainerContentManagerPage() {
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [moduleForm, setModuleForm] = useState({
    title: "",
    description: "",
  });

  const [lessonForms, setLessonForms] = useState({});

  const loadContent = async () => {
    try {
      setLoading(true);
      setError("");

      const content = await getCourseContent(COURSE_ID);
      setModules(content);
    } catch (err) {
      setError(err.message || "Failed to load course content.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContent();
  }, []);

  const handleModuleInputChange = (e) => {
    const { name, value } = e.target;
    setModuleForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCreateModule = async (e) => {
    e.preventDefault();

    try {
      setError("");
      setSuccessMessage("");

      await createModule(COURSE_ID, {
        title: moduleForm.title,
        description: moduleForm.description,
        createdBy: CREATED_BY,
      });

      setSuccessMessage("Module created successfully.");
      setModuleForm({ title: "", description: "" });
      await loadContent();
    } catch (err) {
      setError(err.message || "Failed to create module.");
    }
  };

  const handleLessonInputChange = (moduleId, field, value) => {
    setLessonForms((prev) => ({
      ...prev,
      [moduleId]: {
        ...prev[moduleId],
        [field]: value,
      },
    }));
  };

  const handleCreateLesson = async (e, moduleId) => {
    e.preventDefault();

    const form = lessonForms[moduleId] || {
      title: "",
      description: "",
      required: true,
    };

    try {
      setError("");
      setSuccessMessage("");

      await addLesson(moduleId, {
        title: form.title,
        description: form.description,
        required: form.required ?? true,
        createdBy: CREATED_BY,
      });

      setSuccessMessage("Lesson created successfully.");

      setLessonForms((prev) => ({
        ...prev,
        [moduleId]: {
          title: "",
          description: "",
          required: true,
        },
      }));

      await loadContent();
    } catch (err) {
      setError(err.message || "Failed to create lesson.");
    }
  };

  if (loading) {
    return <div style={styles.message}>Loading trainer content manager...</div>;
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>Trainer Content Manager</h1>

      {error && <div style={styles.error}>{error}</div>}
      {successMessage && <div style={styles.success}>{successMessage}</div>}

      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>Create Module</h2>
        <form onSubmit={handleCreateModule} style={styles.form}>
          <input
            type="text"
            name="title"
            placeholder="Module title"
            value={moduleForm.title}
            onChange={handleModuleInputChange}
            style={styles.input}
            required
          />
          <textarea
            name="description"
            placeholder="Module description"
            value={moduleForm.description}
            onChange={handleModuleInputChange}
            style={styles.textarea}
          />
          <button type="submit" style={styles.button}>
            Create Module
          </button>
        </form>
      </section>

      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>Course Outline</h2>

        {modules.length === 0 ? (
          <p style={styles.message}>No modules available yet.</p>
        ) : (
          modules.map((module) => {
            const lessonForm = lessonForms[module.id] || {
              title: "",
              description: "",
              required: true,
            };

            return (
              <div key={module.id} style={styles.moduleCard}>
                <h3 style={styles.moduleTitle}>
                  {module.position}. {module.title}
                </h3>
                <p style={styles.moduleDescription}>{module.description}</p>

                <div style={styles.lessonList}>
                  {module.lessons && module.lessons.length > 0 ? (
                    module.lessons.map((lesson) => (
                      <div key={lesson.id} style={styles.lessonCard}>
                        <strong>
                          {lesson.position}. {lesson.title}
                        </strong>
                        <p style={styles.lessonDescription}>
                          {lesson.description}
                        </p>
                        <p style={styles.lessonMeta}>
                          {lesson.required ? "Required" : "Optional"}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p style={styles.message}>No lessons yet.</p>
                  )}
                </div>

                <form
                  onSubmit={(e) => handleCreateLesson(e, module.id)}
                  style={styles.form}
                >
                  <h4 style={styles.subheading}>Add Lesson</h4>
                  <input
                    type="text"
                    placeholder="Lesson title"
                    value={lessonForm.title}
                    onChange={(e) =>
                      handleLessonInputChange(module.id, "title", e.target.value)
                    }
                    style={styles.input}
                    required
                  />
                  <textarea
                    placeholder="Lesson description"
                    value={lessonForm.description}
                    onChange={(e) =>
                      handleLessonInputChange(
                        module.id,
                        "description",
                        e.target.value
                      )
                    }
                    style={styles.textarea}
                  />
                  <label style={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={lessonForm.required ?? true}
                      onChange={(e) =>
                        handleLessonInputChange(
                          module.id,
                          "required",
                          e.target.checked
                        )
                      }
                    />
                    Required lesson
                  </label>
                  <button type="submit" style={styles.button}>
                    Add Lesson
                  </button>
                </form>
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: "1000px",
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
  section: {
    backgroundColor: "#ffffff",
    padding: "1.25rem",
    borderRadius: "14px",
    border: "1px solid #bae6fd",
    boxShadow: "0 4px 12px rgba(56, 189, 248, 0.08)",
    marginBottom: "1.5rem",
  },
  sectionTitle: {
    marginBottom: "1rem",
    color: "#155e75",
  },
  subheading: {
    marginBottom: "0.75rem",
    color: "#0369a1",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "0.75rem",
    marginTop: "1rem",
  },
  input: {
    padding: "0.75rem",
    borderRadius: "8px",
    border: "1px solid #bae6fd",
    fontSize: "1rem",
  },
  textarea: {
    padding: "0.75rem",
    borderRadius: "8px",
    border: "1px solid #bae6fd",
    fontSize: "1rem",
    minHeight: "90px",
    resize: "vertical",
  },
  button: {
    width: "fit-content",
    padding: "0.65rem 1rem",
    border: "none",
    borderRadius: "8px",
    background: "linear-gradient(to right, #38bdf8, #06b6d4)",
    color: "#ffffff",
    cursor: "pointer",
    fontWeight: "bold",
    boxShadow: "0 4px 10px rgba(6, 182, 212, 0.2)",
  },
  moduleCard: {
    backgroundColor: "#f8fdff",
    border: "1px solid #dbeafe",
    borderRadius: "12px",
    padding: "1rem",
    marginBottom: "1rem",
  },
  moduleTitle: {
    color: "#0369a1",
    marginBottom: "0.4rem",
  },
  moduleDescription: {
    color: "#475569",
    marginBottom: "1rem",
  },
  lessonList: {
    marginBottom: "1rem",
  },
  lessonCard: {
    backgroundColor: "#ffffff",
    border: "1px solid #e0f2fe",
    borderRadius: "10px",
    padding: "0.75rem",
    marginBottom: "0.75rem",
  },
  lessonDescription: {
    color: "#475569",
    margin: "0.4rem 0",
  },
  lessonMeta: {
    color: "#0891b2",
    fontWeight: "bold",
    fontSize: "0.9rem",
  },
  checkboxLabel: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    color: "#155e75",
  },
  message: {
    color: "#155e75",
  },
  error: {
    color: "#b91c1c",
    backgroundColor: "#fef2f2",
    padding: "1rem",
    borderRadius: "8px",
    border: "1px solid #fecaca",
    marginBottom: "1rem",
  },
  success: {
    color: "#0f766e",
    backgroundColor: "#ecfeff",
    padding: "1rem",
    borderRadius: "8px",
    border: "1px solid #a5f3fc",
    marginBottom: "1rem",
  },
};

export default TrainerContentManagerPage;