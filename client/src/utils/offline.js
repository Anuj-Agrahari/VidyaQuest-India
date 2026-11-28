const OFFLINE_LESSONS_KEY = 'vq_offline_lessons';
const OFFLINE_QUEUE_KEY = 'vq_offline_sync_queue';

export function getSavedOfflineLessons() {
  try {
    return JSON.parse(localStorage.getItem(OFFLINE_LESSONS_KEY) || '[]');
  } catch {
    return [];
  }
}

export function saveLessonOffline(lesson) {
  const existing = getSavedOfflineLessons().filter((l) => l.lessonId !== lesson.lessonId);
  const next = [...existing, { ...lesson, downloadedAt: new Date().toISOString() }];
  localStorage.setItem(OFFLINE_LESSONS_KEY, JSON.stringify(next));
  return next;
}

export function removeOfflineLesson(lessonId) {
  const next = getSavedOfflineLessons().filter((l) => l.lessonId !== lessonId);
  localStorage.setItem(OFFLINE_LESSONS_KEY, JSON.stringify(next));
  return next;
}

export function getOfflineQueue() {
  try {
    return JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || '[]');
  } catch {
    return [];
  }
}

export function queueOfflineActivity(activity) {
  const queue = getOfflineQueue();
  queue.push({ ...activity, completedAt: new Date().toISOString() });
  localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
  return queue;
}

export function clearOfflineQueue() {
  localStorage.setItem(OFFLINE_QUEUE_KEY, '[]');
}
