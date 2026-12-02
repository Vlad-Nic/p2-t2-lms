const BASE_URL = "http://localhost:8080/api/v1";

export async function getCourseContent(courseId) {
  const response = await fetch(`${BASE_URL}/courses/${courseId}/content`);

  if (!response.ok) {
    throw new Error("Failed to fetch course content.");
  }

  return response.json();
}

export async function getCourseProgress(learnerId, courseId) {
  const response = await fetch(
    `${BASE_URL}/learners/${learnerId}/courses/${courseId}/progress`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch course progress.");
  }

  return response.json();
}

export async function updateLessonProgress(learnerId, lessonId, progressPercent) {
  const response = await fetch(
    `${BASE_URL}/learners/${learnerId}/lessons/${lessonId}/progress`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ progressPercent }),
    }
  );

  if (!response.ok) {
    throw new Error("Failed to update lesson progress.");
  }

  return response.json();
}

export async function markLessonComplete(learnerId, lessonId) {
  const response = await fetch(
    `${BASE_URL}/learners/${learnerId}/lessons/${lessonId}/complete`,
    {
      method: "POST",
    }
  );

  if (!response.ok) {
    throw new Error("Failed to mark lesson complete.");
  }

  return response.json();
}