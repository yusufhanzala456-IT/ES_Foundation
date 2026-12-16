const ROOT_API = (
  import.meta.env.VITE_API_BASE_URL ||
  'https://esfoundation-backend.onrender.com/api'
).replace(/\/+$/, '');

const API_BASE = `${ROOT_API}/tests`;

function getAuthHeaders() {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function createTestSeries(payload) {
  const res = await fetch(API_BASE, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({
      title: payload.title,
      examCategory: payload.examCategory || 'JEE',
      durationMinutes: Number(payload.durationMinutes) || 60,
      courseId: payload.courseId || null,
    }),
  });
  if (!res.ok) throw new Error('Failed to create test');
  return res.json();
}

export async function fetchTestsByExam(exam = 'JEE') {
  const url = exam ? `${API_BASE}?exam=${encodeURIComponent(exam)}` : API_BASE;
  const res = await fetch(url, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error('Failed to load tests');
  return res.json();
}

export async function addQuestionToTest(testId, questionData) {
  const res = await fetch(`${API_BASE}/${testId}/questions`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({
      questionText: questionData.questionText,
      optionA: questionData.optionA,
      optionB: questionData.optionB,
      optionC: questionData.optionC,
      optionD: questionData.optionD,
      correctOption: questionData.correctOption,
      marks: Number(questionData.marks) || 4,
    }),
  });
  if (!res.ok) throw new Error('Failed to add question');
  return res.json();
}

export async function fetchTestQuestions(testId) {
  const res = await fetch(`${API_BASE}/${testId}/questions`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error('Failed to load questions');
  return res.json();
}

export async function submitTestAttempt(testId, answersMap) {
  const res = await fetch(`${API_BASE}/${testId}/submit`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ answers: answersMap }),
  });
  if (!res.ok) throw new Error('Failed to submit test');
  return res.json();
}