import { apiClient } from "./apiClient";

export async function getCourseContent(courseId) {
  return apiClient.get(`/courses/${courseId}/content`);
}

export async function getCourseProgress(learnerId, courseId) {
  return apiClient.get(`/learners/${learnerId}/courses/${courseId}/progress`);
}

export async function updateLessonProgress(learnerId, lessonId, progressPercent) {
  return apiClient.put(`/learners/${learnerId}/lessons/${lessonId}/progress`, {
    progressPercent,
  });
}

export async function markLessonComplete(learnerId, lessonId) {
  return apiClient.post(`/learners/${learnerId}/lessons/${lessonId}/complete`);
}