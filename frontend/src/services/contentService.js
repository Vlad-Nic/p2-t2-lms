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

export async function createModule(courseId, moduleData) {
  return apiClient.post(`/courses/${courseId}/modules`, moduleData);
}

export async function addLesson(moduleId, lessonData) {
  return apiClient.post(`/modules/${moduleId}/lessons`, lessonData);
}

export async function addResource(lessonId, resourceData) {
  return apiClient.post(`/lessons/${lessonId}/resources`, resourceData);
}

export async function updateModule(moduleId, moduleData) {
  return apiClient.put(`/modules/${moduleId}`, moduleData);
}

export async function deleteModule(moduleId) {
  return apiClient.delete(`/modules/${moduleId}`);
}

export async function updateLesson(lessonId, lessonData) {
  return apiClient.put(`/lessons/${lessonId}`, lessonData);
}

export async function deleteLesson(lessonId) {
  return apiClient.delete(`/lessons/${lessonId}`);
}