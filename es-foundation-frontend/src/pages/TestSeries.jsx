import { useEffect, useState } from 'react';
import { ClipboardCheck, Plus, CheckCircle2, ArrowLeft, Award } from 'lucide-react';
import { apiRequest } from '../api/client';

export default function TestSeriesPanel({
  batches = [],
  canManageBatch,
  triggerToast,
}) {
  const [activeExam, setActiveExam] = useState('JEE');
  const [tests, setTests] = useState([]);
  const [loadingTests, setLoadingTests] = useState(false);

  // Admin: Create Test Form
  const [newTest, setNewTest] = useState({
    title: '',
    examCategory: 'JEE',
    durationMinutes: 180,
  });

  // Admin: Selected Test & Add Question Form
  const [selectedTestId, setSelectedTestId] = useState('');
  const [questionForm, setQuestionForm] = useState({
    questionText: '',
    optionA: '',
    optionB: '',
    optionC: '',
    optionD: '',
    correctOption: 'A',
    marks: 4,
  });

  // Student: Live Attempt State
  const [attemptingTest, setAttemptingTest] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const hasAnyManagePermission = batches.some((b) => canManageBatch(b.courseId));

  const loadTests = async (examFilter = activeExam) => {
    try {
      setLoadingTests(true);
      const query = examFilter && examFilter !== 'All' ? `?exam=${encodeURIComponent(examFilter)}` : '';
      const data = await apiRequest(`/tests${query}`);
      const list = Array.isArray(data) ? data : [];
      setTests(list);
      if (list.length > 0 && !selectedTestId) {
        setSelectedTestId(String(list[0].testId));
      }
    } catch (err) {
      triggerToast(err.message || 'Could not load tests');
    } finally {
      setLoadingTests(false);
    }
  };

  useEffect(() => {
    loadTests(activeExam);
    setNewTest((prev) => ({
      ...prev,
      examCategory: activeExam === 'All' ? 'JEE' : activeExam,
    }));
  }, [activeExam]);

  const handleCreateTest = async (e) => {
    e.preventDefault();
    if (!newTest.title.trim()) return;
    try {
      const created = await apiRequest('/tests', {
        method: 'POST',
        body: JSON.stringify({
          title: newTest.title.trim(),
          examCategory: newTest.examCategory,
          durationMinutes: Number(newTest.durationMinutes) || 180,
        }),
      });
      setNewTest((prev) => ({ ...prev, title: '' }));
      await loadTests(activeExam);
      if (created?.testId) {
        setSelectedTestId(String(created.testId));
      }
      triggerToast(`Test "${created.title}" created in MySQL!`);
    } catch (err) {
      triggerToast(err.message || 'Failed to create test');
    }
  };

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    if (!selectedTestId) {
      triggerToast('Pehle ek test select ya create karo');
      return;
    }
    try {
      await apiRequest(`/tests/${selectedTestId}/questions`, {
        method: 'POST',
        body: JSON.stringify({
          questionText: questionForm.questionText.trim(),
          optionA: questionForm.optionA.trim(),
          optionB: questionForm.optionB.trim(),
          optionC: questionForm.optionC.trim(),
          optionD: questionForm.optionD.trim(),
          correctOption: questionForm.correctOption,
          marks: Number(questionForm.marks) || 4,
        }),
      });
      setQuestionForm({
        questionText: '',
        optionA: '',
        optionB: '',
        optionC: '',
        optionD: '',
        correctOption: 'A',
        marks: 4,
      });
      triggerToast('Question saved to MySQL!');
    } catch (err) {
      triggerToast(err.message || 'Failed to add question');
    }
  };

  const handleStartTest = async (testObj) => {
    try {
      setResult(null);
      setAnswers({});
      const qs = await apiRequest(`/tests/${testObj.testId}/questions`);
      setQuestions(Array.isArray(qs) ? qs : []);
      setAttemptingTest(testObj);
    } catch (err) {
      triggerToast(err.message || 'Could not load questions');
    }
  };

  const handleSelectOption = (questionId, opt) => {
    setAnswers((prev) => ({
      ...prev,
      [String(questionId)]: opt,
    }));
  };

  const handleSubmitTest = async () => {
    if (!attemptingTest) return;
    try {
      setSubmitting(true);
      const res = await apiRequest(`/tests/${attemptingTest.testId}/submit`, {
        method: 'POST',
        body: JSON.stringify({ answers }),
      });
      setResult(res);
      triggerToast(`Test submitted! Score: ${res.score}/${res.totalMarks}`);
    } catch (err) {
      triggerToast(err.message || 'Failed to submit test');
    } finally {
      setSubmitting(false);
    }
  };

  if (attemptingTest) {
    return (
      <div className="animate-fade-slide space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded bg-sky-400/15 text-sky-200">
              {attemptingTest.examCategory} • {attemptingTest.durationMinutes} Mins
            </span>
            <h1 className="es-heading text-2xl mt-1">{attemptingTest.title}</h1>
          </div>
          <button
            onClick={() => {
              setAttemptingTest(null);
              setQuestions([]);
              setResult(null);
            }}
            className="es-btn-secondary flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Tests</span>
          </button>
        </div>

        {result ? (
          <div className="es-panel p-6 space-y-4">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-lg">
              <Award className="w-6 h-6" />
              <span>Test Result</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-[#070C17] border border-sky-400/15">
                <p className="text-slate-400">Score</p>
                <p className="text-xl font-extrabold text-white mt-1">
                  {result.score} / {result.totalMarks}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#070C17] border border-sky-400/15">
                <p className="text-slate-400">Correct</p>
                <p className="text-xl font-extrabold text-emerald-400 mt-1">
                  {result.correctAnswers} / {result.totalQuestions}
                </p>
              </div>
            </div>
          </div>
        ) : questions.length === 0 ? (
          <div className="es-panel p-8 text-center text-xs text-slate-400">
            Is test mein abhi koi question add nahi hua hai. Admin / Teacher se pehle question add karwao.
          </div>
        ) : (
          <div className="space-y-4">
            {questions.map((q, idx) => {
              const selected = answers[String(q.questionId)];
              const opts = [
                { key: 'A', text: q.optionA },
                { key: 'B', text: q.optionB },
                { key: 'C', text: q.optionC },
                { key: 'D', text: q.optionD },
              ];
              return (
                <div key={q.questionId} className="es-panel p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold text-white">
                      <span className="text-sky-400 mr-2">Q{idx + 1}.</span>
                      {q.questionText}
                    </p>
                    <span className="text-[11px] font-semibold text-sky-200/80 whitespace-nowrap">
                      +{q.marks || 4} Marks
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    {opts.map((o) => {
                      const isPicked = selected === o.key;
                      return (
                        <button
                          key={o.key}
                          type="button"
                          onClick={() => handleSelectOption(q.questionId, o.key)}
                          className={`text-left px-3.5 py-2.5 rounded-xl border transition cursor-pointer ${
                            isPicked
                              ? 'bg-sky-400/20 border-sky-400 text-white font-bold'
                              : 'bg-[#070C17] border-sky-400/15 text-slate-300 hover:border-sky-400/40'
                          }`}
                        >
                          <strong className="text-sky-300 mr-2">{o.key}.</strong>
                          {o.text}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            <div className="flex justify-end pt-2">
              <button
                type="button"
                disabled={submitting}
                onClick={handleSubmitTest}
                className="es-btn-primary px-6 py-2.5"
              >
                {submitting ? 'Submitting...' : 'Submit Test'}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="animate-fade-slide space-y-6">
      <div>
        <h1 className="es-heading text-3xl">All-India Test Series</h1>
        <p className="text-xs text-slate-400 mt-1">
          Scheduled CBT mock tests backed by MySQL.
        </p>
      </div>

      {/* Exam Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {['All', 'JEE', 'NEET', 'FOUNDATION'].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveExam(cat)}
            className={`es-pill ${activeExam === cat ? 'es-pill-active' : ''}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Available Tests Grid */}
      {loadingTests ? (
        <div className="es-panel p-8 text-center text-xs text-slate-400">Loading tests...</div>
      ) : tests.length === 0 ? (
        <div className="es-panel p-8 text-center text-xs text-slate-400">
          No tests found for {activeExam}. {hasAnyManagePermission && 'Create one below!'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tests.map((t, idx) => (
            <div key={t.testId} className="es-panel p-5 flex items-center justify-between gap-3">
              <div>
                <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-sky-400/15 text-sky-200">
                  {t.examCategory} • Test #{idx + 1}
                </span>
                <p className="text-sm font-bold text-white mt-2">{t.title}</p>
                <p className="text-xs text-slate-400 mt-1">{t.durationMinutes || 180} Mins • CBT Test</p>
              </div>
              <div className="flex items-center gap-2">
                {hasAnyManagePermission && (
                  <button
                    type="button"
                    onClick={() => setSelectedTestId(String(t.testId))}
                    className="es-btn-secondary text-xs"
                  >
                    Select
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleStartTest(t)}
                  className="es-btn-primary text-xs"
                >
                  Attempt
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ADMIN / TEACHER: CREATE TEST & ADD QUESTIONS */}
      {hasAnyManagePermission && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-2">
          {/* Create Test Form */}
          <form onSubmit={handleCreateTest} className="es-panel p-5 space-y-3 text-xs">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Plus className="w-4 h-4 text-sky-400" />
              <span>Create New Test</span>
            </div>

            <div>
              <label className="block text-slate-300 mb-1">Test Title *</label>
              <input
                type="text"
                required
                placeholder="e.g., JEE Mains Mock Test 1"
                value={newTest.title}
                onChange={(e) => setNewTest({ ...newTest, title: e.target.value })}
                className="es-input"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 mb-1">Exam Category</label>
                <select
                  value={newTest.examCategory}
                  onChange={(e) => setNewTest({ ...newTest, examCategory: e.target.value })}
                  className="es-input"
                >
                  <option value="JEE">JEE</option>
                  <option value="NEET">NEET</option>
                  <option value="FOUNDATION">FOUNDATION</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Duration (Mins)</label>
                <input
                  type="number"
                  min={5}
                  value={newTest.durationMinutes}
                  onChange={(e) => setNewTest({ ...newTest, durationMinutes: e.target.value })}
                  className="es-input"
                />
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button type="submit" className="es-btn-primary">
                Create Test
              </button>
            </div>
          </form>

          {/* Add Question Form */}
          <form onSubmit={handleAddQuestion} className="es-panel p-5 space-y-3 text-xs">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <ClipboardCheck className="w-4 h-4 text-sky-400" />
              <span>Add Question to Test</span>
            </div>

            <div>
              <label className="block text-slate-300 mb-1">Target Test *</label>
              <select
                required
                value={selectedTestId}
                onChange={(e) => setSelectedTestId(e.target.value)}
                className="es-input"
              >
                <option value="">-- Select Test --</option>
                {tests.map((t) => (
                  <option key={t.testId} value={t.testId}>
                    [{t.examCategory}] {t.title} (#{t.testId})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-300 mb-1">Question Text *</label>
              <input
                type="text"
                required
                placeholder="Enter question..."
                value={questionForm.questionText}
                onChange={(e) => setQuestionForm({ ...questionForm, questionText: e.target.value })}
                className="es-input"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                placeholder="Option A"
                value={questionForm.optionA}
                onChange={(e) => setQuestionForm({ ...questionForm, optionA: e.target.value })}
                className="es-input"
              />
              <input
                type="text"
                required
                placeholder="Option B"
                value={questionForm.optionB}
                onChange={(e) => setQuestionForm({ ...questionForm, optionB: e.target.value })}
                className="es-input"
              />
              <input
                type="text"
                required
                placeholder="Option C"
                value={questionForm.optionC}
                onChange={(e) => setQuestionForm({ ...questionForm, optionC: e.target.value })}
                className="es-input"
              />
              <input
                type="text"
                required
                placeholder="Option D"
                value={questionForm.optionD}
                onChange={(e) => setQuestionForm({ ...questionForm, optionD: e.target.value })}
                className="es-input"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 mb-1">Correct Option</label>
                <select
                  value={questionForm.correctOption}
                  onChange={(e) => setQuestionForm({ ...questionForm, correctOption: e.target.value })}
                  className="es-input"
                >
                  <option value="A">Option A</option>
                  <option value="B">Option B</option>
                  <option value="C">Option C</option>
                  <option value="D">Option D</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Marks</label>
                <input
                  type="number"
                  min={1}
                  value={questionForm.marks}
                  onChange={(e) => setQuestionForm({ ...questionForm, marks: e.target.value })}
                  className="es-input"
                />
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button type="submit" className="es-btn-primary flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Save Question</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}