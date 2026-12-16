import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ClipboardCheck,
  Plus,
  CheckCircle2,
  ArrowLeft,
  Award,
  Clock,
  Trash2,
  Trophy,
  History,
  ListChecks,
} from 'lucide-react';
import { apiRequest } from '../api/client';

const getTestId = (t) => t?.testId ?? t?.id;
const getCourseId = (b) => b?.courseId ?? b?.id;

const parseOptionList = (val) => {
  if (!val) return [];
  return String(val)
    .split(',')
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean);
};

export default function TestSeriesPanel({
  batches = [],
  canManageBatch,
  triggerToast,
}) {
  const [activeExam, setActiveExam] = useState('All');
  const [tests, setTests] = useState([]);
  const [loadingTests, setLoadingTests] = useState(false);

  const [myAttempts, setMyAttempts] = useState([]);
  const [leaderboardTest, setLeaderboardTest] = useState(null);
  const [leaderboardRows, setLeaderboardRows] = useState([]);

  const manageableBatches = useMemo(() => {
    if (!Array.isArray(batches)) return [];
    if (typeof canManageBatch !== 'function') return batches;
    return batches.filter((b) => canManageBatch(getCourseId(b)));
  }, [batches, canManageBatch]);

  const defaultBatchId = manageableBatches[0] ? String(getCourseId(manageableBatches[0])) : '';

  const batchMap = useMemo(() => {
    const map = new Map();
    if (Array.isArray(batches)) {
      for (const b of batches) {
        const cid = getCourseId(b);
        if (cid !== undefined && cid !== null) {
          map.set(String(cid), b);
        }
      }
    }
    return map;
  }, [batches]);

  const [newTest, setNewTest] = useState({
    title: '',
    examCategory: 'JEE',
    courseId: '',
    durationMinutes: 180,
  });

  useEffect(() => {
    if (defaultBatchId) {
      setNewTest((prev) => {
        const hasValidCurrent = manageableBatches.some(
          (b) => String(getCourseId(b)) === String(prev.courseId)
        );
        return hasValidCurrent ? prev : { ...prev, courseId: defaultBatchId };
      });
    }
  }, [defaultBatchId, manageableBatches]);

  const [selectedTestId, setSelectedTestId] = useState('');
  const [managedQuestions, setManagedQuestions] = useState([]);
  const [questionForm, setQuestionForm] = useState({
    questionType: 'SINGLE',
    questionText: '',
    optionA: '',
    optionB: '',
    optionC: '',
    optionD: '',
    correctOption: 'A',
    correctOptionsMulti: ['A'],
    marks: 4,
  });

  const [attemptingTest, setAttemptingTest] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const answersRef = useRef({});
  const autoSubmittedRef = useRef(false);

  const hasAnyManagePermission = manageableBatches.length > 0;

  const loadTests = async (examFilter = activeExam, preferredId = null) => {
    try {
      setLoadingTests(true);
      const query = examFilter && examFilter !== 'All' ? `?exam=${encodeURIComponent(examFilter)}` : '';
      const data = await apiRequest(`/tests${query}`);
      const list = Array.isArray(data) ? data : [];
      setTests(list);

      if (preferredId) {
        setSelectedTestId(String(preferredId));
      } else if (list.length > 0) {
        const hasCurrent = list.some((t) => String(getTestId(t)) === String(selectedTestId));
        if (!hasCurrent) {
          setSelectedTestId(String(getTestId(list[0])));
        }
      } else {
        setSelectedTestId('');
      }
    } catch (err) {
      triggerToast(err.message || 'Could not load tests');
    } finally {
      setLoadingTests(false);
    }
  };

  const loadMyAttempts = async () => {
    try {
      const data = await apiRequest('/tests/my-attempts');
      setMyAttempts(Array.isArray(data) ? data : []);
    } catch {
      setMyAttempts([]);
    }
  };

  const loadManagedQuestions = async (testId) => {
    if (!hasAnyManagePermission || !testId) {
      setManagedQuestions([]);
      return;
    }
    try {
      const data = await apiRequest(`/tests/${testId}/manage-questions`);
      setManagedQuestions(Array.isArray(data) ? data : []);
    } catch {
      setManagedQuestions([]);
    }
  };

  useEffect(() => {
    loadTests(activeExam);
    loadMyAttempts();
    setNewTest((prev) => ({
      ...prev,
      examCategory: activeExam === 'All' ? prev.examCategory : activeExam,
    }));
  }, [activeExam]);

  useEffect(() => {
    if (selectedTestId && hasAnyManagePermission) {
      loadManagedQuestions(selectedTestId);
    } else {
      setManagedQuestions([]);
    }
  }, [selectedTestId, hasAnyManagePermission]);

  const performSubmit = async (answersPayload, isAutoSubmit = false) => {
    const activeId = getTestId(attemptingTest);
    if (!activeId || submitting) return;
    try {
      setSubmitting(true);
      const res = await apiRequest(`/tests/${activeId}/submit`, {
        method: 'POST',
        body: JSON.stringify({ answers: answersPayload }),
      });
      setResult(res);
      loadMyAttempts();
      triggerToast(
        isAutoSubmit
          ? `Time up! Test auto-submitted. Score: ${res.score}/${res.totalMarks}`
          : `Test submitted! Score: ${res.score}/${res.totalMarks}`
      );
    } catch (err) {
      triggerToast(err.message || 'Failed to submit test');
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (!attemptingTest || result || questions.length === 0) return;

    const intervalId = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(intervalId);
          if (!autoSubmittedRef.current) {
            autoSubmittedRef.current = true;
            performSubmit(answersRef.current, true);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(intervalId);
  }, [attemptingTest, result, questions.length]);

  const formatTimer = (totalSec) => {
    const safeSec = Math.max(0, totalSec);
    const mins = Math.floor(safeSec / 60);
    const secs = safeSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleCreateTest = async (e) => {
    e.preventDefault();
    if (!newTest.title.trim()) return;

    const chosenCourseId = newTest.courseId || defaultBatchId;
    if (!chosenCourseId) {
      triggerToast('Pehle ek batch/course select karo');
      return;
    }

    try {
      const payload = {
        title: newTest.title.trim(),
        examCategory: newTest.examCategory,
        courseId: Number(chosenCourseId),
        durationMinutes: Number(newTest.durationMinutes) || 180,
      };
      const created = await apiRequest('/tests', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      const createdId = getTestId(created);
      const savedCategory = created?.examCategory || payload.examCategory;

      setNewTest((prev) => ({ ...prev, title: '' }));
      setActiveExam('All');
      await loadTests('All', createdId);

      if (createdId) {
        setSelectedTestId(String(createdId));
      }
      triggerToast(`Test "${created.title}" (${savedCategory}) batch #${chosenCourseId} ke liye create ho gaya!`);
    } catch (err) {
      triggerToast(err.message || 'Failed to create test');
    }
  };

  const handleDeleteTest = async (testObj) => {
    const tid = getTestId(testObj);
    try {
      await apiRequest(`/tests/${tid}`, { method: 'DELETE' });
      if (String(selectedTestId) === String(tid)) {
        setSelectedTestId('');
      }
      if (getTestId(leaderboardTest) === tid) {
        setLeaderboardTest(null);
      }
      await loadTests(activeExam);
      triggerToast(`Deleted test "${testObj.title}"`);
    } catch (err) {
      triggerToast(err.message || 'Failed to delete test');
    }
  };

  const toggleMultiCorrectOption = (opt) => {
    setQuestionForm((prev) => {
      const exists = prev.correctOptionsMulti.includes(opt);
      const next = exists
        ? prev.correctOptionsMulti.filter((x) => x !== opt)
        : [...prev.correctOptionsMulti, opt];
      return { ...prev, correctOptionsMulti: next };
    });
  };

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    if (!selectedTestId) {
      triggerToast('Pehle ek test select ya create karo');
      return;
    }

    const isMulti = questionForm.questionType === 'MULTIPLE';
    const finalCorrect = isMulti
      ? [...questionForm.correctOptionsMulti].sort().join(',')
      : questionForm.correctOption;

    if (!finalCorrect) {
      triggerToast('Kam se kam ek correct option select karo');
      return;
    }

    try {
      await apiRequest(`/tests/${selectedTestId}/questions`, {
        method: 'POST',
        body: JSON.stringify({
          questionType: questionForm.questionType,
          questionText: questionForm.questionText.trim(),
          optionA: questionForm.optionA.trim(),
          optionB: questionForm.optionB.trim(),
          optionC: questionForm.optionC.trim(),
          optionD: questionForm.optionD.trim(),
          correctOption: finalCorrect,
          marks: Number(questionForm.marks) || 4,
        }),
      });
      setQuestionForm((prev) => ({
        ...prev,
        questionText: '',
        optionA: '',
        optionB: '',
        optionC: '',
        optionD: '',
        correctOption: 'A',
        correctOptionsMulti: ['A'],
        marks: 4,
      }));
      await loadManagedQuestions(selectedTestId);
      triggerToast('Question saved to MySQL!');
    } catch (err) {
      triggerToast(err.message || 'Failed to add question');
    }
  };

  const handleDeleteQuestion = async (questionId) => {
    try {
      await apiRequest(`/tests/questions/${questionId}`, { method: 'DELETE' });
      await loadManagedQuestions(selectedTestId);
      triggerToast('Question deleted!');
    } catch (err) {
      triggerToast(err.message || 'Failed to delete question');
    }
  };

  const handleOpenLeaderboard = async (testObj) => {
    const tid = getTestId(testObj);
    try {
      const data = await apiRequest(`/tests/${tid}/leaderboard`);
      setLeaderboardRows(Array.isArray(data) ? data : []);
      setLeaderboardTest(testObj);
    } catch (err) {
      triggerToast(err.message || 'Failed to load leaderboard');
    }
  };

  const handleStartTest = async (testObj) => {
    const tid = getTestId(testObj);
    try {
      setResult(null);
      setAnswers({});
      answersRef.current = {};
      autoSubmittedRef.current = false;

      const qs = await apiRequest(`/tests/${tid}/questions`);
      const qList = Array.isArray(qs) ? qs : [];
      setQuestions(qList);

      const mins = Number(testObj.durationMinutes) || 60;
      setSecondsLeft(mins * 60);
      setAttemptingTest(testObj);
    } catch (err) {
      triggerToast(err.message || 'Could not load questions');
    }
  };

  const handleSelectOption = (questionId, opt, isMultiple = false) => {
    if (result) return;
    setAnswers((prev) => {
      const key = String(questionId);
      let nextVal = opt;

      if (isMultiple) {
        const currentList = parseOptionList(prev[key]);
        const updatedList = currentList.includes(opt)
          ? currentList.filter((x) => x !== opt)
          : [...currentList, opt].sort();
        nextVal = updatedList.join(',');
      }

      const updated = {
        ...prev,
        [key]: nextVal,
      };
      answersRef.current = updated;
      return updated;
    });
  };

  const handleSubmitTest = async () => {
    if (autoSubmittedRef.current) return;
    autoSubmittedRef.current = true;
    await performSubmit(answersRef.current, false);
  };

  if (attemptingTest) {
    const attemptBatch = batchMap.get(String(attemptingTest.courseId));
    return (
      <div className="animate-fade-slide space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded bg-sky-400/15 text-sky-200">
              {attemptingTest.examCategory}
              {attemptBatch ? ` • ${attemptBatch.title}` : ''}
              {' • '}
              {attemptingTest.durationMinutes} Mins
            </span>
            <h1 className="es-heading text-2xl mt-1">{attemptingTest.title}</h1>
          </div>

          <div className="flex items-center gap-3">
            {!result && questions.length > 0 && (
              <div
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-extrabold ${
                  secondsLeft <= 60
                    ? 'bg-red-500/20 border-red-500/40 text-red-300'
                    : 'bg-[#070C17] border-sky-400/25 text-sky-200'
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>{formatTimer(secondsLeft)}</span>
              </div>
            )}

            <button
              onClick={() => {
                setAttemptingTest(null);
                setQuestions([]);
                setResult(null);
                setSecondsLeft(0);
              }}
              className="es-btn-secondary flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Tests</span>
            </button>
          </div>
        </div>

        {result ? (
          <div className="space-y-5">
            <div className="es-panel p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-lg">
                  <Award className="w-6 h-6" />
                  <span>Test Result &amp; Answer Key</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAttemptingTest(null);
                    handleOpenLeaderboard(attemptingTest);
                  }}
                  className="es-btn-secondary flex items-center gap-1.5 text-xs"
                >
                  <Trophy className="w-3.5 h-3.5 text-amber-400" />
                  <span>View Leaderboard</span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-[#070C17] border border-sky-400/15">
                  <p className="text-slate-400">Final Score</p>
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
                <div className="p-3.5 rounded-xl bg-[#070C17] border border-sky-400/15">
                  <p className="text-slate-400">Incorrect (-1 Single / -2 Multi)</p>
                  <p className="text-xl font-extrabold text-red-400 mt-1">
                    {result.wrongAnswers ?? 0}
                  </p>
                </div>
              </div>
            </div>

            {Array.isArray(result.review) && result.review.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-sm font-bold text-sky-100">Detailed Answer Key Review</h2>
                {result.review.map((item, idx) => {
                  const isMulti = item.questionType === 'MULTIPLE';
                  const penalty = item.penalty ?? (isMulti ? 2 : 1);
                  const correctSet = parseOptionList(item.correctOption);
                  const selectedSet = parseOptionList(item.selectedOption);
                  const opts = [
                    { key: 'A', text: item.optionA },
                    { key: 'B', text: item.optionB },
                    { key: 'C', text: item.optionC },
                    { key: 'D', text: item.optionD },
                  ];

                  return (
                    <div key={item.questionId} className="es-panel p-5 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-bold text-white">
                          <span className="text-sky-400 mr-2">Q{idx + 1}.</span>
                          {item.questionText}
                          <span className="ml-2 text-[10px] px-2 py-0.5 rounded bg-sky-400/10 text-sky-300">
                            {isMulti ? 'Multiple Choice' : 'Single MCQ'}
                          </span>
                        </p>
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase whitespace-nowrap ${
                            item.status === 'CORRECT'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              : item.status === 'WRONG'
                              ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {item.status === 'CORRECT'
                            ? `+${item.marks} Correct`
                            : item.status === 'WRONG'
                            ? `-${penalty} Wrong`
                            : '0 Unattempted'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {opts.map((o) => {
                          const isCorrect = correctSet.includes(o.key);
                          const isSelected = selectedSet.includes(o.key);
                          let style = 'bg-[#070C17] border-sky-400/15 text-slate-300';
                          if (isCorrect) {
                            style = 'bg-emerald-500/15 border-emerald-500/50 text-emerald-200 font-bold';
                          } else if (isSelected && !isCorrect) {
                            style = 'bg-red-500/15 border-red-500/50 text-red-200 font-bold';
                          }

                          return (
                            <div key={o.key} className={`px-3.5 py-2.5 rounded-xl border ${style}`}>
                              <strong className="mr-2">{o.key}.</strong>
                              <span>{o.text}</span>
                              {isCorrect && <span className="ml-2 text-[10px] uppercase">(Correct)</span>}
                              {isSelected && !isCorrect && (
                                <span className="ml-2 text-[10px] uppercase">(Your Choice)</span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : questions.length === 0 ? (
          <div className="es-panel p-8 text-center text-xs text-slate-400">
            Is test mein abhi koi question add nahi hua hai. Admin / Teacher se pehle question add karwao.
          </div>
        ) : (
          <div className="space-y-4">
            {questions.map((q, idx) => {
              const isMulti = q.questionType === 'MULTIPLE';
              const penalty = isMulti ? 2 : 1;
              const selectedSet = parseOptionList(answers[String(q.questionId)]);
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
                      <span className="ml-2 text-[10px] px-2 py-0.5 rounded bg-sky-400/10 text-sky-300">
                        {isMulti ? 'Multiple Choice' : 'Single MCQ'}
                      </span>
                    </p>
                    <span className="text-[11px] font-semibold text-sky-200/80 whitespace-nowrap">
                      +{q.marks || 4} / -{penalty}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    {opts.map((o) => {
                      const isPicked = selectedSet.includes(o.key);
                      return (
                        <button
                          key={o.key}
                          type="button"
                          onClick={() => handleSelectOption(q.questionId, o.key, isMulti)}
                          className={`text-left px-3.5 py-2.5 rounded-xl border transition cursor-pointer ${
                            isPicked
                              ? 'bg-sky-400/20 border-sky-400 text-white font-bold'
                              : 'bg-[#070C17] border-sky-400/15 text-slate-300 hover:border-sky-400/40'
                          }`}
                        >
                          <strong className="text-sky-300 mr-2">
                            {isMulti ? (isPicked ? `[✓ ${o.key}]` : `[ ${o.key} ]`) : `${o.key}.`}
                          </strong>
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
          Batch-wise scheduled CBT mock tests with Single MCQ (-1) &amp; Multiple Choice (-2) marking.
        </p>
      </div>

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

      {loadingTests ? (
        <div className="es-panel p-8 text-center text-xs text-slate-400">Loading tests...</div>
      ) : tests.length === 0 ? (
        <div className="es-panel p-8 text-center text-xs text-slate-400">
          No tests found for {activeExam}. {hasAnyManagePermission && 'Create one below!'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tests.map((t, idx) => {
            const tid = getTestId(t);
            const testBatch = batchMap.get(String(t.courseId));
            return (
              <div key={tid ?? idx} className="es-panel p-5 flex items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-sky-400/15 text-sky-200">
                    {t.examCategory}
                    {testBatch ? ` • ${testBatch.title}` : t.courseId ? ` • Batch #${t.courseId}` : ''}
                    {' • '}
                    Test #{idx + 1}
                  </span>
                  <p className="text-sm font-bold text-white mt-2">{t.title}</p>
                  <p className="text-xs text-slate-400 mt-1">{t.durationMinutes || 180} Mins • CBT Test</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenLeaderboard(t)}
                    title="Leaderboard"
                    className="p-2 rounded-xl bg-[#070C17] border border-sky-400/20 text-amber-300 hover:border-amber-400/50 cursor-pointer"
                  >
                    <Trophy className="w-3.5 h-3.5" />
                  </button>

                  {hasAnyManagePermission && (
                    <>
                      <button
                        type="button"
                        onClick={() => setSelectedTestId(String(tid))}
                        className={`text-xs ${
                          String(selectedTestId) === String(tid) ? 'es-btn-enrolled' : 'es-btn-secondary'
                        }`}
                      >
                        {String(selectedTestId) === String(tid) ? 'Selected' : 'Manage'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteTest(t)}
                        title="Delete Test"
                        className="p-2 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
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
            );
          })}
        </div>
      )}

      {leaderboardTest && (
        <div className="es-panel p-5 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Trophy className="w-4 h-4 text-amber-400" />
              <span>Leaderboard — {leaderboardTest.title}</span>
            </div>
            <button
              type="button"
              onClick={() => setLeaderboardTest(null)}
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              Close
            </button>
          </div>

          {leaderboardRows.length === 0 ? (
            <p className="text-slate-400 py-2">Abhi tak kisi student ne ye test submit nahi kiya hai.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-sky-400/15 text-slate-400">
                    <th className="py-2 pr-3">Rank</th>
                    <th className="py-2 pr-3">Student</th>
                    <th className="py-2 pr-3">Score</th>
                    <th className="py-2 pr-3">Correct / Wrong</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboardRows.map((row, i) => (
                    <tr key={row.attemptId} className="border-b border-sky-400/10 text-slate-200">
                      <td className="py-2 pr-3 font-extrabold text-amber-300">#{i + 1}</td>
                      <td className="py-2 pr-3 font-semibold">{row.studentName}</td>
                      <td className="py-2 pr-3 font-bold text-white">
                        {row.score} / {row.totalMarks}
                      </td>
                      <td className="py-2 pr-3">
                        <span className="text-emerald-400">{row.correctAnswers}C</span> /{' '}
                        <span className="text-red-400">{row.wrongAnswers}W</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {myAttempts.length > 0 && (
        <div className="es-panel p-5 space-y-3 text-xs">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <History className="w-4 h-4 text-sky-400" />
            <span>My Recent Test Attempts</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {myAttempts.slice(0, 6).map((att) => (
              <div
                key={att.attemptId}
                className="p-3.5 rounded-xl bg-[#070C17] border border-sky-400/15 flex items-center justify-between"
              >
                <div>
                  <p className="font-bold text-white">{att.testTitle}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Correct: {att.correctAnswers} • Wrong: {att.wrongAnswers}
                  </p>
                </div>
                <span className="px-3 py-1 rounded-lg bg-sky-400/15 text-sky-200 font-extrabold">
                  {att.score} / {att.totalMarks}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {hasAnyManagePermission && (
        <div className="space-y-5 pt-2">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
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
                  placeholder="e.g., JEE Mock Test 1"
                  value={newTest.title}
                  onChange={(e) => setNewTest({ ...newTest, title: e.target.value })}
                  className="es-input"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Batch / Course *</label>
                <select
                  required
                  value={newTest.courseId || defaultBatchId}
                  onChange={(e) => setNewTest({ ...newTest, courseId: e.target.value })}
                  className="es-input"
                >
                  <option value="">-- Select Batch --</option>
                  {manageableBatches.map((b) => {
                    const cid = getCourseId(b);
                    return (
                      <option key={cid} value={String(cid)}>
                        {b.title} ({b.examCategory} • #{cid})
                      </option>
                    );
                  })}
                </select>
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
                    min={1}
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

            <form onSubmit={handleAddQuestion} className="es-panel p-5 space-y-3 text-xs">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <ClipboardCheck className="w-4 h-4 text-sky-400" />
                <span>Add Question to Test</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">
                    Target Test * ({tests.length} available)
                  </label>
                  <select
                    required
                    value={selectedTestId}
                    onChange={(e) => setSelectedTestId(e.target.value)}
                    className="es-input"
                  >
                    <option value="">-- Select Test --</option>
                    {tests.map((t, i) => {
                      const tid = getTestId(t);
                      return (
                        <option key={tid ?? i} value={String(tid ?? '')}>
                          [{t.examCategory}] {t.title} (#{tid})
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 mb-1">Question Type</label>
                  <select
                    value={questionForm.questionType}
                    onChange={(e) => setQuestionForm({ ...questionForm, questionType: e.target.value })}
                    className="es-input"
                  >
                    <option value="SINGLE">Single MCQ (-1 Negative)</option>
                    <option value="MULTIPLE">Multiple Choice (-2 Negative)</option>
                  </select>
                </div>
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">
                    {questionForm.questionType === 'MULTIPLE'
                      ? 'Correct Options (Select 1 or more)'
                      : 'Correct Option'}
                  </label>

                  {questionForm.questionType === 'MULTIPLE' ? (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {['A', 'B', 'C', 'D'].map((opt) => {
                        const checked = questionForm.correctOptionsMulti.includes(opt);
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => toggleMultiCorrectOption(opt)}
                            className={`px-3 py-1.5 rounded-lg border font-bold transition cursor-pointer ${
                              checked
                                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                                : 'bg-[#070C17] border-sky-400/15 text-slate-400'
                            }`}
                          >
                            {checked ? `✓ ${opt}` : opt}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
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
                  )}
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

          {selectedTestId && (
            <div className="es-panel p-5 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <ListChecks className="w-4 h-4 text-sky-400" />
                  <span>Questions in Selected Test ({managedQuestions.length})</span>
                </div>
              </div>

              {managedQuestions.length === 0 ? (
                <p className="text-slate-400">Is test mein abhi koi question nahi hai.</p>
              ) : (
                <div className="space-y-2">
                  {managedQuestions.map((mq, i) => {
                    const isMulti = mq.questionType === 'MULTIPLE';
                    const penalty = isMulti ? 2 : 1;
                    return (
                      <div
                        key={mq.questionId}
                        className="p-3.5 rounded-xl bg-[#070C17] border border-sky-400/15 flex items-start justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <p className="font-bold text-white">
                            <span className="text-sky-400 mr-1.5">Q{i + 1}.</span>
                            {mq.questionText}
                            <span className="ml-2 text-[10px] px-2 py-0.5 rounded bg-sky-400/10 text-sky-300">
                              {isMulti ? 'Multiple Choice' : 'Single MCQ'}
                            </span>
                          </p>
                          <p className="text-[11px] text-slate-400">
                            A: {mq.optionA} | B: {mq.optionB} | C: {mq.optionC} | D: {mq.optionD}
                          </p>
                          <p className="text-[11px] font-semibold text-emerald-400">
                            Correct: {mq.correctOption} (+{mq.marks} / -{penalty})
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteQuestion(mq.questionId)}
                          title="Delete Question"
                          className="p-2 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}