import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MonitorPlay,
  FolderKanban,
  FileText,
  ClipboardCheck,
  Users,
  Search,
  ChevronRight,
  ChevronDown,
  Plus,
  X,
  LogOut,
  Sparkles,
  CheckCircle2,
  BookOpen,
  Shield,
  Lock,
  Trash2,
  Video,
  Upload,
  ExternalLink,
  Layers,
  Radio,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import TestSeriesPanel from '../components/TestSeriesPanel';
import LiveClassroomPanel from '../components/LiveClassroomPanel';
import { apiRequest, uploadFile } from '../api/client';

const FILE_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/api\/?$/, '');

function resolveFileUrl(url) {
  if (!url) return '';
  if (/^https?:\/\//i.test(url)) return url;
  const normalizedPath = url.startsWith('/') ? url : `/${url}`;
  return `${FILE_BASE_URL}${normalizedPath}`;
}

export default function Batches() {
  const navigate = useNavigate();
  const currentUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('currentUser') || 'null');
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    if (!currentUser || !localStorage.getItem('token')) {
      navigate('/login');
    }
  }, [currentUser, navigate]);

  const role = currentUser?.role || 'STUDENT';
  const isAdmin = role === 'ADMIN';
  const isTeacher = role === 'TEACHER';

  const [activeNav, setActiveNav] = useState('batches');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const [batches, setBatches] = useState([]);
  const [loadingBatches, setLoadingBatches] = useState(true);
  const [users, setUsers] = useState([]);

  // MySQL Enrollment States
  const [enrolledIds, setEnrolledIds] = useState([]);
  const [enrolledStudents, setEnrolledStudents] = useState([]);
  const [selectedEnrolledStudentId, setSelectedEnrolledStudentId] = useState('');

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  // Classroom Curriculum States
  const [subjects, setSubjects] = useState([]);
  const [activeSubjectId, setActiveSubjectId] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [activeChapterId, setActiveChapterId] = useState(null);
  const [topics, setTopics] = useState([]);
  const [playingTopic, setPlayingTopic] = useState(null);
  const [loadingCurriculum, setLoadingCurriculum] = useState(false);

  // Add Subject / Chapter / Topic Inputs
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newChapterName, setNewChapterName] = useState('');
  const [topicForm, setTopicForm] = useState({
    title: '',
    videoUrl: '',
    notesPdfUrl: '',
    isFreeDemo: false,
  });
  const [uploadingPdf, setUploadingPdf] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    subjectsSummary: '',
    examCategory: 'JEE',
    classLevel: 'TWELFTH',
    language: 'HINGLISH',
    startDate: '2027-01-10',
    price: '',
    originalPrice: '',
    description: '',
    trending: true,
  });

  const triggerToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3200);
  };

  const fetchBatches = async () => {
    try {
      setLoadingBatches(true);
      const data = await apiRequest('/courses');
      setBatches(data || []);
    } catch (err) {
      triggerToast(err.message || 'Failed to load batches');
    } finally {
      setLoadingBatches(false);
    }
  };

  const fetchAdminUsers = async () => {
    if (!isAdmin) return;
    try {
      const data = await apiRequest('/admin/users');
      setUsers(data || []);
    } catch (err) {
      triggerToast(err.message || 'Failed to load users');
    }
  };

  const fetchMyEnrollments = async () => {
    if (role !== 'STUDENT') return;
    try {
      const ids = await apiRequest('/enrollments/my');
      setEnrolledIds(ids || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (localStorage.getItem('token')) {
      fetchBatches();
      if (isAdmin) fetchAdminUsers();
      if (role === 'STUDENT') fetchMyEnrollments();
    }
  }, [isAdmin, role]);

  const canManageBatch = (courseId) => {
    if (isAdmin) return true;
    if (isTeacher) return currentUser?.assignedBatchIds?.includes(courseId);
    return false;
  };

  const hasBatchAccess = (courseId) => {
    if (canManageBatch(courseId)) return true;
    if (role === 'STUDENT') return enrolledIds.includes(courseId);
    return false;
  };

  const loadBatchCurriculum = async (courseId) => {
    try {
      setLoadingCurriculum(true);
      setPlayingTopic(null);
      const subs = await apiRequest(`/subjects/course/${courseId}`);
      setSubjects(subs || []);

      if (subs && subs.length > 0) {
        const firstSubId = subs[0].subjectId;
        setActiveSubjectId(firstSubId);
        const chaps = await apiRequest(`/chapters/subject/${firstSubId}`);
        setChapters(chaps || []);

        if (chaps && chaps.length > 0) {
          const firstChapId = chaps[0].chapterId;
          setActiveChapterId(firstChapId);
          const tops = await apiRequest(`/topics/chapter/${firstChapId}`);
          setTopics(tops || []);
        } else {
          setActiveChapterId(null);
          setTopics([]);
        }
      } else {
        setActiveSubjectId(null);
        setChapters([]);
        setActiveChapterId(null);
        setTopics([]);
      }
    } catch (err) {
      triggerToast(err.message || 'Batch locked or could not load curriculum');
      setSubjects([]);
      setChapters([]);
      setTopics([]);
    } finally {
      setLoadingCurriculum(false);
    }
  };

  const openBatchModal = async (batch) => {
    setSelectedBatch(batch);
    setSelectedEnrolledStudentId('');

    if (!hasBatchAccess(batch.courseId)) {
      setSubjects([]);
      setChapters([]);
      setTopics([]);
      setEnrolledStudents([]);
      triggerToast(`Enroll in "${batch.title}" to unlock batch content.`);
      return;
    }

    loadBatchCurriculum(batch.courseId);

    if (canManageBatch(batch.courseId)) {
      try {
        const students = await apiRequest(`/enrollments/course/${batch.courseId}`);
        setEnrolledStudents(students || []);
      } catch {
        setEnrolledStudents([]);
      }
    } else {
      setEnrolledStudents([]);
    }
  };

  const handleSelectSubject = async (subjectId) => {
    setActiveSubjectId(subjectId);
    setPlayingTopic(null);
    try {
      const chaps = await apiRequest(`/chapters/subject/${subjectId}`);
      setChapters(chaps || []);
      if (chaps && chaps.length > 0) {
        const firstChapId = chaps[0].chapterId;
        setActiveChapterId(firstChapId);
        const tops = await apiRequest(`/topics/chapter/${firstChapId}`);
        setTopics(tops || []);
      } else {
        setActiveChapterId(null);
        setTopics([]);
      }
    } catch (err) {
      triggerToast(err.message);
    }
  };

  const handleSelectChapter = async (chapterId) => {
    setActiveChapterId(chapterId);
    setPlayingTopic(null);
    try {
      const tops = await apiRequest(`/topics/chapter/${chapterId}`);
      setTopics(tops || []);
    } catch (err) {
      triggerToast(err.message);
    }
  };

  const handleAddSubject = async (e) => {
    e.preventDefault();
    if (!newSubjectName.trim() || !selectedBatch) return;
    try {
      const created = await apiRequest('/subjects', {
        method: 'POST',
        body: JSON.stringify({
          name: newSubjectName.trim(),
          courseId: selectedBatch.courseId,
        }),
      });
      setSubjects((prev) => [...prev, created]);
      setActiveSubjectId(created.subjectId);
      setChapters([]);
      setActiveChapterId(null);
      setTopics([]);
      setNewSubjectName('');
      triggerToast(`Subject "${created.name}" added!`);
    } catch (err) {
      triggerToast(err.message);
    }
  };

  const handleAddChapter = async (e) => {
    e.preventDefault();
    if (!newChapterName.trim() || !activeSubjectId) return;
    try {
      const created = await apiRequest('/chapters', {
        method: 'POST',
        body: JSON.stringify({
          name: newChapterName.trim(),
          subjectId: activeSubjectId,
        }),
      });
      setChapters((prev) => [...prev, created]);
      setActiveChapterId(created.chapterId);
      setTopics([]);
      setNewChapterName('');
      triggerToast(`Chapter "${created.name}" added!`);
    } catch (err) {
      triggerToast(err.message);
    }
  };

  const handlePdfSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingPdf(true);
      const res = await uploadFile(file);
      setTopicForm((prev) => ({ ...prev, notesPdfUrl: res.url }));
      triggerToast(`Uploaded PDF: ${res.fileName}`);
    } catch (err) {
      triggerToast(err.message);
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleAddTopic = async (e) => {
    e.preventDefault();
    if (!topicForm.title.trim() || !activeChapterId) return;
    try {
      const created = await apiRequest('/topics', {
        method: 'POST',
        body: JSON.stringify({
          title: topicForm.title.trim(),
          videoUrl: topicForm.videoUrl.trim() || null,
          notesPdfUrl: topicForm.notesPdfUrl.trim() || null,
          isFreeDemo: topicForm.isFreeDemo,
          chapterId: activeChapterId,
        }),
      });
      setTopics((prev) => [...prev, created]);
      setTopicForm({ title: '', videoUrl: '', notesPdfUrl: '', isFreeDemo: false });
      triggerToast(`Lecture "${created.title}" published!`);
    } catch (err) {
      triggerToast(err.message);
    }
  };

  const handleDeleteSubject = async (e, subjectId) => {
    e.stopPropagation();
    try {
      await apiRequest(`/subjects/${subjectId}`, { method: 'DELETE' });
      const remaining = subjects.filter((s) => s.subjectId !== subjectId);
      setSubjects(remaining);
      if (activeSubjectId === subjectId) {
        if (remaining.length > 0) {
          handleSelectSubject(remaining[0].subjectId);
        } else {
          setActiveSubjectId(null);
          setChapters([]);
          setActiveChapterId(null);
          setTopics([]);
        }
      }
      triggerToast('Subject deleted.');
    } catch (err) {
      triggerToast(err.message);
    }
  };

  const handleDeleteChapter = async (e, chapterId) => {
    e.stopPropagation();
    try {
      await apiRequest(`/chapters/${chapterId}`, { method: 'DELETE' });
      const remaining = chapters.filter((c) => c.chapterId !== chapterId);
      setChapters(remaining);
      if (activeChapterId === chapterId) {
        if (remaining.length > 0) {
          handleSelectChapter(remaining[0].chapterId);
        } else {
          setActiveChapterId(null);
          setTopics([]);
        }
      }
      triggerToast('Chapter deleted.');
    } catch (err) {
      triggerToast(err.message);
    }
  };

  const handleDeleteTopic = async (topicId) => {
    try {
      await apiRequest(`/topics/${topicId}`, { method: 'DELETE' });
      setTopics((prev) => prev.filter((t) => t.topicId !== topicId));
      if (playingTopic?.topicId === topicId) setPlayingTopic(null);
      triggerToast('Lecture deleted.');
    } catch (err) {
      triggerToast(err.message);
    }
  };

  const getEmbedUrl = (url) => {
    if (!url) return null;
    const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&?/]+)/);
    return ytMatch?.[1] ? `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1` : url;
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    navigate('/login');
  };

  const toggleUserTeacherRole = async (userId) => {
    try {
      const updatedUser = await apiRequest(`/admin/users/${userId}/toggle-teacher`, {
        method: 'PATCH',
      });
      setUsers((prev) => prev.map((u) => (u.userId === userId ? updatedUser : u)));
      triggerToast(`Updated ${updatedUser.name} to ${updatedUser.role}`);
    } catch (err) {
      triggerToast(err.message);
    }
  };

  const toggleBatchAssignment = async (teacherUser, courseId) => {
    const current = teacherUser.assignedBatchIds || [];
    const nextBatches = current.includes(courseId)
      ? current.filter((id) => id !== courseId)
      : [...current, courseId];

    try {
      const updatedUser = await apiRequest(`/admin/users/${teacherUser.userId}/assign-batches`, {
        method: 'PUT',
        body: JSON.stringify({ batchIds: nextBatches }),
      });
      setUsers((prev) => prev.map((u) => (u.userId === teacherUser.userId ? updatedUser : u)));
      triggerToast('Batch permissions saved!');
    } catch (err) {
      triggerToast(err.message);
    }
  };

  const handleCreateBatch = async (e) => {
    e.preventDefault();
    try {
      const created = await apiRequest('/courses', {
        method: 'POST',
        body: JSON.stringify({
          ...formData,
          description: formData.description || formData.subjectsSummary,
          startDate: formData.startDate || null,
          price: Number(formData.price),
          originalPrice: formData.originalPrice ? Number(formData.originalPrice) : null,
          isPublished: true,
        }),
      });

      setBatches((prev) => [created, ...prev]);
      setShowCreateModal(false);
      setFormData({
        title: '',
        subjectsSummary: '',
        examCategory: 'JEE',
        classLevel: 'TWELFTH',
        language: 'HINGLISH',
        startDate: '2027-01-10',
        price: '',
        originalPrice: '',
        description: '',
        trending: true,
      });
      triggerToast(`"${created.title}" published!`);
    } catch (err) {
      triggerToast(err.message || 'Could not create batch');
    }
  };

  const handleDeleteBatch = async (e, courseId) => {
    e.stopPropagation();
    try {
      await apiRequest(`/courses/${courseId}`, { method: 'DELETE' });
      setBatches((prev) => prev.filter((b) => b.courseId !== courseId));
      if (selectedBatch?.courseId === courseId) setSelectedBatch(null);
      triggerToast('Batch deleted.');
    } catch (err) {
      triggerToast(err.message || 'Delete failed');
    }
  };

  const handleEnroll = async (e, batch) => {
    e.stopPropagation();
    if (enrolledIds.includes(batch.courseId)) {
      openBatchModal(batch);
      return;
    }
    try {
      await apiRequest(`/enrollments/${batch.courseId}`, { method: 'POST' });
      const nextIds = [...enrolledIds, batch.courseId];
      setEnrolledIds(nextIds);
      triggerToast(`Enrolled in "${batch.title}"!`);
      if (selectedBatch?.courseId === batch.courseId) {
        loadBatchCurriculum(batch.courseId);
      }
    } catch (err) {
      triggerToast(err.message || 'Enrollment failed');
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Coming Soon';
    const d = new Date(dateStr);
    return isNaN(d.getTime())
      ? dateStr
      : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  if (!currentUser) return null;

  const categories = ['All', 'JEE', 'NEET', 'FOUNDATION'];

  const visibleBatches = batches.filter((b) => {
    if (activeNav === 'my-batches') {
      if (isTeacher && !currentUser.assignedBatchIds?.includes(b.courseId)) return false;
      if (role === 'STUDENT' && !enrolledIds.includes(b.courseId)) return false;
    }
    const matchesSearch =
      b.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (b.subjectsSummary || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || b.examCategory === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const trendingBatches = visibleBatches.filter((b) => b.trending);

  const renderBatchCard = (batch) => {
    const discount =
      batch.originalPrice && batch.originalPrice > batch.price
        ? batch.originalPrice - batch.price
        : 0;
    const isEnrolled = enrolledIds.includes(batch.courseId);
    const hasManageAccess = canManageBatch(batch.courseId);
    const unlocked = hasBatchAccess(batch.courseId);

    return (
      <div key={batch.courseId} onClick={() => openBatchModal(batch)} className="es-batch-card group">
        <div>
          <div className="es-batch-banner">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {batch.trending && (
                  <span className="bg-white text-slate-950 text-[11px] font-bold px-3 py-1 rounded-full">
                    Trending
                  </span>
                )}
                {role === 'STUDENT' && (
                  <span
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                      isEnrolled
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-slate-900/80 text-slate-300 border border-sky-400/20'
                    }`}
                  >
                    {isEnrolled ? 'Enrolled' : 'Locked'}
                  </span>
                )}
              </div>

              {isAdmin && (
                <button
                  onClick={(e) => handleDeleteBatch(e, batch.courseId)}
                  title="Delete Batch"
                  className="p-1.5 rounded-lg bg-black/60 text-slate-400 hover:text-red-400 transition cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div>
              <h3 className="es-heading text-xl group-hover:text-sky-200 transition-colors leading-tight line-clamp-2">
                {batch.title}
              </h3>
              <p className="text-xs text-slate-400 mt-1 line-clamp-1">
                {batch.subjectsSummary || batch.description}
              </p>
            </div>
          </div>

          <div className="p-5 pb-3">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span>{batch.examCategory}</span>
              <span className="px-2 py-0.5 rounded border border-sky-400/20 text-[10px] font-semibold tracking-wider text-sky-200/80 uppercase">
                {batch.language || 'HINGLISH'}
              </span>
            </div>

            <h4 className="text-sm font-bold text-white line-clamp-1">{batch.title}</h4>
            <p className="text-xs text-slate-500 mt-1">Starts on {formatDate(batch.startDate)}</p>
          </div>
        </div>

        <div className="px-5 pb-5 pt-2 flex items-center justify-between gap-2.5">
          <div className="min-w-0">
            <div className="flex items-baseline gap-1.5 whitespace-nowrap">
              <span className="text-lg font-extrabold text-white">
                ₹{Number(batch.price).toLocaleString('en-IN')}
              </span>
              {batch.originalPrice > batch.price && (
                <span className="text-xs text-slate-500 line-through">
                  ₹{Number(batch.originalPrice).toLocaleString('en-IN')}
                </span>
              )}
            </div>
            {discount > 0 && (
              <p className="text-[11px] font-semibold text-emerald-400 mt-0.5 whitespace-nowrap">
                ₹{Number(discount).toLocaleString('en-IN')} OFF
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isAdmin || isTeacher ? (
              hasManageAccess ? (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    openBatchModal(batch);
                  }}
                  className="es-btn-primary whitespace-nowrap shrink-0"
                >
                  Manage Batch
                </button>
              ) : (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    openBatchModal(batch);
                  }}
                  className="es-btn-locked whitespace-nowrap shrink-0"
                >
                  <Lock className="w-3 h-3" />
                  <span>View Only</span>
                </button>
              )
            ) : (
              <button
                onClick={(e) => handleEnroll(e, batch)}
                className={`${isEnrolled ? 'es-btn-enrolled' : 'es-btn-secondary'} whitespace-nowrap shrink-0`}
              >
                {isEnrolled ? 'Open Class' : 'Enroll Now'}
              </button>
            )}

            <button
              onClick={(e) => {
                e.stopPropagation();
                openBatchModal(batch);
              }}
              className="p-2.5 rounded-xl bg-[#070C17] group-hover:bg-sky-400/15 border border-sky-400/15 text-slate-300 transition cursor-pointer shrink-0"
            >
              {unlocked ? <ChevronRight className="w-4 h-4" /> : <Lock className="w-4 h-4 text-slate-400" />}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const sidebarItems = [
    { id: 'batches', label: 'Batches', icon: MonitorPlay },
    { id: 'my-batches', label: isTeacher ? 'My Assigned Batches' : 'My batches', icon: FolderKanban },
    { id: 'live-class', label: 'Live Class', icon: Radio },
    { id: 'notes', label: 'Notes', icon: FileText },
    { id: 'test-series', label: 'Test series', icon: ClipboardCheck },
    ...(isAdmin ? [{ id: 'faculty-access', label: 'Faculty & Access', icon: Users }] : []),
  ];

  const canEditSelectedBatch = selectedBatch ? canManageBatch(selectedBatch.courseId) : false;
  const hasAccessToSelectedBatch = selectedBatch ? hasBatchAccess(selectedBatch.courseId) : false;

  return (
    <div className="min-h-screen flex flex-col">
      {toastMsg && (
        <div className="es-toast">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* TOP HEADER */}
      <header className="es-navbar">
        <div onClick={() => setActiveNav('batches')} className="cursor-pointer">
          <BrandLogo variant="navbar" />
        </div>

        <div className="flex items-center gap-4">
          {isAdmin && (
            <button onClick={() => setShowCreateModal(true)} className="es-btn-primary flex items-center gap-1.5 whitespace-nowrap shrink-0">
              <Plus className="w-4 h-4" />
              <span>Create Batch</span>
            </button>
          )}

          <div className="flex items-center gap-2.5">
            <div className="text-right hidden sm:block">
              <span className="text-xs text-slate-300 block">
                Hi, <strong className="text-white">{currentUser.name}</strong>
              </span>
              <span className="text-[10px] text-sky-300/60 uppercase tracking-wider">{role}</span>
            </div>
            <div className="w-8 h-8 rounded-full bg-white text-slate-950 font-black text-xs flex items-center justify-center uppercase">
              {currentUser.name?.charAt(0)}
            </div>
          </div>

          <button onClick={handleLogout} title="Logout" className="text-slate-400 hover:text-red-400 transition cursor-pointer p-1.5">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* BODY */}
      <div className="flex flex-1">
        <aside className="es-sidebar">
          <div>
            <p className="px-3 text-[10px] font-bold tracking-widest text-sky-200/40 uppercase mb-3">
              Learn Online
            </p>
            <nav className="space-y-1">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveNav(item.id)}
                    className={`es-sidebar-link ${activeNav === item.id ? 'es-sidebar-link-active' : ''}`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="p-3 rounded-xl es-panel text-[11px] text-slate-400 flex items-center gap-2">
            <Shield className="w-4 h-4 text-sky-300" />
            <span>
              Access: <strong className="text-white">{role}</strong>
            </span>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="flex-1 p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {(activeNav === 'batches' || activeNav === 'my-batches') && (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <h1 className="es-heading text-3xl">
                  {activeNav === 'my-batches'
                    ? isTeacher
                      ? 'My Assigned Batches'
                      : 'My Batches'
                    : 'Batches'}
                </h1>

                <div className="relative w-full sm:w-80">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder='Search for "batches"'
                    className="es-input pl-10"
                  />
                </div>
              </div>

              {loadingBatches ? (
                <div className="es-panel p-12 text-center text-sm text-sky-200/70">
                  Loading batches from database...
                </div>
              ) : (
                <>
                  {activeNav === 'batches' && trendingBatches.length > 0 && (
                    <section className="mb-10">
                      <h2 className="text-sm font-bold text-sky-100 mb-4">Trending now</h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {trendingBatches.map(renderBatchCard)}
                      </div>
                    </section>
                  )}

                  <section>
                    <h2 className="text-sm font-bold text-sky-100 mb-4">
                      {activeNav === 'my-batches' ? 'Assigned / Enrolled Courses' : 'Current batches'}
                    </h2>

                    <div className="flex flex-wrap gap-2 mb-6">
                      {categories.map((cat) => (
                        <button
                          key={cat}
                          onClick={() => setSelectedCategory(cat)}
                          className={`es-pill ${selectedCategory === cat ? 'es-pill-active' : ''}`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>

                    {visibleBatches.length === 0 ? (
                      <div className="es-panel p-10 text-center text-sm text-slate-400">
                        {activeNav === 'my-batches' && role === 'STUDENT'
                          ? 'You are not enrolled in any batch yet. Enroll in a batch from "Batches" to access content.'
                          : isAdmin
                          ? 'No batches yet. Click "+ Create Batch" to publish your first batch!'
                          : 'No batches available right now.'}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {visibleBatches.map(renderBatchCard)}
                      </div>
                    )}
                  </section>
                </>
              )}
            </>
          )}

          {activeNav === 'live-class' && (
            <div className="animate-fade-slide rounded-2xl">
              <LiveClassroomPanel
                currentUser={currentUser}
                enrolledIds={enrolledIds}
                batches={batches}
              />
            </div>
          )}

          {activeNav === 'faculty-access' && isAdmin && (
            <div className="animate-fade-slide">
              <div className="mb-6">
                <h1 className="es-heading text-3xl">Faculty &amp; Batch Access Control</h1>
                <p className="text-xs text-slate-400 mt-1">
                  Approve registered accounts as Teachers and assign them to specific batches.
                </p>
              </div>

              {users.length === 0 ? (
                <div className="es-panel p-10 text-center text-sm text-slate-400">
                  No registered users yet. Create an account via /register first.
                </div>
              ) : (
                <div className="space-y-4">
                  {users.map((user) => (
                    <div key={user.userId} className="es-panel p-5 flex flex-col gap-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2.5">
                            <h3 className="text-base font-bold text-white">{user.name}</h3>
                            <span
                              className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                                user.role === 'TEACHER'
                                  ? 'bg-white text-slate-950'
                                  : 'bg-slate-800 text-slate-400'
                              }`}
                            >
                              {user.role}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5">{user.email}</p>
                        </div>

                        <button
                          onClick={() => toggleUserTeacherRole(user.userId)}
                          className={
                            user.role === 'TEACHER'
                              ? 'px-4 py-2 rounded-xl text-xs font-bold bg-red-500/15 text-red-300 border border-red-500/30 hover:bg-red-500/25 cursor-pointer'
                              : 'es-btn-primary whitespace-nowrap shrink-0'
                          }
                        >
                          {user.role === 'TEACHER' ? 'Revoke Teacher Access' : 'Approve as Teacher'}
                        </button>
                      </div>

                      {user.role === 'TEACHER' && (
                        <div className="pt-3 border-t border-sky-400/10">
                          <p className="text-[11px] font-semibold text-slate-400 mb-2.5">
                            Allowed Batches:
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {batches.map((b) => {
                              const assigned = user.assignedBatchIds?.includes(b.courseId);
                              return (
                                <button
                                  key={b.courseId}
                                  type="button"
                                  onClick={() => toggleBatchAssignment(user, b.courseId)}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                                    assigned
                                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                                      : 'bg-[#070C17] border-sky-400/15 text-slate-400 hover:text-white'
                                  }`}
                                >
                                  {assigned ? '✓ ' : '+ '}
                                  {b.title}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeNav === 'notes' && (
            <div className="animate-fade-slide">
              <h1 className="es-heading text-3xl mb-2">Study Notes &amp; DPPs</h1>
              <p className="text-xs text-slate-400 mb-6">
                {role === 'STUDENT'
                  ? 'Access notes for batches where you are enrolled.'
                  : 'Open any batch below to upload or view chapter-wise notes.'}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {batches.map((b) => {
                  const unlocked = hasBatchAccess(b.courseId);
                  return (
                    <div
                      key={b.courseId}
                      onClick={() => openBatchModal(b)}
                      className="es-panel p-5 hover:border-sky-400/40 transition flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div>
                        <p className="text-sm font-bold text-white">{b.title} — Study Material</p>
                        <p className="text-xs text-slate-400 mt-1">{b.subjectsSummary}</p>
                      </div>
                      {unlocked ? (
                        <span className="es-btn-primary whitespace-nowrap shrink-0">Open Notes</span>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => handleEnroll(e, b)}
                          className="es-btn-secondary flex items-center gap-1.5 whitespace-nowrap shrink-0"
                        >
                          <Lock className="w-3.5 h-3.5" />
                          <span>Enroll</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeNav === 'test-series' && (
            <TestSeriesPanel
              batches={batches}
              enrolledIds={enrolledIds}
              canManageBatch={canManageBatch}
              triggerToast={triggerToast}
            />
          )}
        </main>
      </div>

      {/* ADMIN CREATE BATCH MODAL */}
      {showCreateModal && isAdmin && (
        <div className="es-modal-backdrop">
          <div className="es-modal-box max-w-lg">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-sky-300" />
                <h2 className="text-lg font-bold text-white">Create New Batch (Admin)</h2>
              </div>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateBatch} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">Batch Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., JEE Target 2027"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="es-input"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Subjects *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Physics, Chemistry, Maths"
                  value={formData.subjectsSummary}
                  onChange={(e) => setFormData({ ...formData, subjectsSummary: e.target.value })}
                  className="es-input"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">Exam Category</label>
                  <select
                    value={formData.examCategory}
                    onChange={(e) => setFormData({ ...formData, examCategory: e.target.value })}
                    className="es-input"
                  >
                    <option value="JEE">JEE</option>
                    <option value="NEET">NEET</option>
                    <option value="FOUNDATION">FOUNDATION</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 mb-1">Class Level</label>
                  <select
                    value={formData.classLevel}
                    onChange={(e) => setFormData({ ...formData, classLevel: e.target.value })}
                    className="es-input"
                  >
                    <option value="TWELFTH">TWELFTH</option>
                    <option value="ELEVENTH">ELEVENTH</option>
                    <option value="TENTH">TENTH</option>
                    <option value="NINTH">NINTH</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 mb-1">Medium</label>
                  <select
                    value={formData.language}
                    onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                    className="es-input"
                  >
                    <option value="HINGLISH">HINGLISH</option>
                    <option value="ENGLISH">ENGLISH</option>
                    <option value="HINDI">HINDI</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">Start Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="es-input"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 mb-1">Offer Price (₹) *</label>
                  <input
                    type="number"
                    required
                    placeholder="19999"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="es-input"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 mb-1">Original MRP (₹)</label>
                  <input
                    type="number"
                    placeholder="29999"
                    value={formData.originalPrice}
                    onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value })}
                    className="es-input"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-slate-300 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.trending}
                  onChange={(e) => setFormData({ ...formData, trending: e.target.checked })}
                  className="accent-sky-400"
                />
                <span>Show in Trending Now</span>
              </label>

              <div className="flex justify-end gap-3 pt-3 border-t border-sky-400/15">
                <button type="button" onClick={() => setShowCreateModal(false)} className="es-btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="es-btn-primary whitespace-nowrap shrink-0">
                  Publish Batch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* LIVE CLASSROOM & CURRICULUM MODAL */}
      {selectedBatch && (
        <div className="es-modal-backdrop">
          <div className="es-modal-box max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-sky-400/15">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white text-slate-950">
                    {selectedBatch.examCategory} • {selectedBatch.language}
                  </span>
                  {canEditSelectedBatch && (
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      Instructor / Admin Edit Mode
                    </span>
                  )}
                </div>
                <h2 className="es-heading text-2xl mt-2">{selectedBatch.title}</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  {selectedBatch.subjectsSummary} • Starts on {formatDate(selectedBatch.startDate)}
                </p>
              </div>

              <button onClick={() => setSelectedBatch(null)} className="text-slate-400 hover:text-white cursor-pointer p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            {!hasAccessToSelectedBatch ? (
              <div className="mt-6 p-6 rounded-2xl bg-[#070C17] border border-sky-400/20 text-center space-y-4">
                <div className="w-11 h-11 rounded-full bg-sky-400/10 border border-sky-400/25 flex items-center justify-center mx-auto text-sky-300">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Batch Content is Locked</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Enroll in <strong className="text-sky-200">{selectedBatch.title}</strong> to access subjects, chapters, lectures, and notes.
                  </p>
                </div>
                {role === 'STUDENT' && (
                  <button onClick={(e) => handleEnroll(e, selectedBatch)} className="es-btn-primary whitespace-nowrap shrink-0">
                    Enroll in Batch
                  </button>
                )}
              </div>
            ) : (
              <>
                {canEditSelectedBatch && (
                  <div className="mt-4 p-3.5 rounded-xl bg-[#070C17] border border-sky-400/15 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 text-sky-200 font-bold">
                      <Users className="w-4 h-4 text-sky-400" />
                      <span>Enrolled Students: {enrolledStudents.length}</span>
                    </div>

                    {enrolledStudents.length > 0 ? (
                      <div className="relative w-full sm:w-72">
                        <select
                          value={selectedEnrolledStudentId}
                          onChange={(e) => setSelectedEnrolledStudentId(e.target.value)}
                          aria-label="Enrolled Students"
                          className="es-input bg-[#0B1221] pr-9 appearance-none cursor-pointer"
                        >
                          <option value="">
                            -- Select Enrolled Student ({enrolledStudents.length}) --
                          </option>
                          {enrolledStudents.map((st) => (
                            <option key={st.userId} value={String(st.userId)}>
                              {st.name} ({st.email})
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                      </div>
                    ) : (
                      <span className="text-[11px] text-slate-500">No students enrolled yet</span>
                    )}
                  </div>
                )}

                {playingTopic && (
                  <div className="mt-5 p-4 rounded-2xl bg-[#070C17] border border-sky-400/25">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Video className="w-4 h-4 text-sky-400" />
                        <span className="text-xs font-bold text-white">{playingTopic.title}</span>
                      </div>
                      <button onClick={() => setPlayingTopic(null)} className="text-[11px] text-slate-400 hover:text-white cursor-pointer">
                        Close Player
                      </button>
                    </div>
                    <div className="aspect-video w-full rounded-xl overflow-hidden bg-black">
                      <iframe
                        src={getEmbedUrl(playingTopic.videoUrl)}
                        title={playingTopic.title}
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  </div>
                )}

                {/* SUBJECTS TABS + DELETE BUTTON */}
                <div className="mt-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-sky-300" />
                      <span>Subjects</span>
                    </h3>

                    {canEditSelectedBatch && (
                      <form onSubmit={handleAddSubject} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={newSubjectName}
                          onChange={(e) => setNewSubjectName(e.target.value)}
                          placeholder="New Subject (e.g. Physics)"
                          className="es-input py-1.5"
                        />
                        <button type="submit" className="es-btn-primary py-1.5 whitespace-nowrap shrink-0">
                          + Add Subject
                        </button>
                      </form>
                    )}
                  </div>

                  {loadingCurriculum ? (
                    <p className="text-xs text-slate-400 py-4">Loading syllabus...</p>
                  ) : subjects.length === 0 ? (
                    <div className="p-5 rounded-xl bg-[#070C17]/80 border border-sky-400/10 text-xs text-slate-400">
                      No subjects added yet. {canEditSelectedBatch && 'Add the first subject above!'}
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {subjects.map((sub) => (
                        <div key={sub.subjectId} className="inline-flex items-center">
                          <button
                            onClick={() => handleSelectSubject(sub.subjectId)}
                            className={`${activeSubjectId === sub.subjectId ? 'es-btn-primary' : 'es-btn-secondary'} whitespace-nowrap shrink-0`}
                          >
                            {sub.name}
                          </button>
                          {canEditSelectedBatch && (
                            <button
                              onClick={(e) => handleDeleteSubject(e, sub.subjectId)}
                              title="Delete Subject"
                              className="ml-1 p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* CHAPTERS + LECTURES GRID */}
                {activeSubjectId && (
                  <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5 pt-5 border-t border-sky-400/15">
                    {/* CHAPTERS LIST + DELETE BUTTON */}
                    <div className="md:col-span-1 space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-sky-300" />
                        <span>Chapters</span>
                      </h4>

                      {canEditSelectedBatch && (
                        <form onSubmit={handleAddChapter} className="flex gap-1.5">
                          <input
                            type="text"
                            value={newChapterName}
                            onChange={(e) => setNewChapterName(e.target.value)}
                            placeholder="Add Chapter..."
                            className="es-input py-1.5"
                          />
                          <button type="submit" className="px-3 py-1.5 rounded-xl bg-sky-400 text-slate-950 text-xs font-bold cursor-pointer">
                            +
                          </button>
                        </form>
                      )}

                      {chapters.length === 0 ? (
                        <p className="text-xs text-slate-500">No chapters yet.</p>
                      ) : (
                        <div className="space-y-1.5">
                          {chapters.map((ch, idx) => (
                            <div
                              key={ch.chapterId}
                              onClick={() => handleSelectChapter(ch.chapterId)}
                              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                                activeChapterId === ch.chapterId
                                  ? 'bg-sky-400/20 text-white border border-sky-400/40'
                                  : 'bg-[#070C17] text-slate-400 hover:text-white border border-sky-400/10'
                              }`}
                            >
                              <span className="truncate">
                                <span className="text-sky-400 mr-1.5">0{idx + 1}.</span>
                                {ch.name}
                              </span>
                              {canEditSelectedBatch && (
                                <button
                                  onClick={(e) => handleDeleteChapter(e, ch.chapterId)}
                                  title="Delete Chapter"
                                  className="text-slate-500 hover:text-red-400 p-1 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* LECTURES & PDF NOTES LIST + DELETE BUTTON */}
                    <div className="md:col-span-2 space-y-4">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Lectures &amp; PDF Notes
                      </h4>

                      {activeChapterId && canEditSelectedBatch && (
                        <form onSubmit={handleAddTopic} className="p-4 rounded-xl bg-[#070C17] border border-sky-400/20 space-y-3 text-xs">
                          <p className="font-bold text-sky-200">+ Publish New Lecture / Notes</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <input
                              type="text"
                              required
                              placeholder="Lecture Title (e.g. L1: Kinematics)"
                              value={topicForm.title}
                              onChange={(e) => setTopicForm({ ...topicForm, title: e.target.value })}
                              className="es-input bg-[#0B1221]"
                            />
                            <input
                              type="url"
                              placeholder="YouTube Video URL (optional)"
                              value={topicForm.videoUrl}
                              onChange={(e) => setTopicForm({ ...topicForm, videoUrl: e.target.value })}
                              className="es-input bg-[#0B1221]"
                            />
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#0B1221] border border-dashed border-sky-400/35 text-sky-200 cursor-pointer hover:border-sky-400">
                              <Upload className="w-3.5 h-3.5" />
                              <span>
                                {uploadingPdf
                                  ? 'Uploading PDF...'
                                  : topicForm.notesPdfUrl
                                  ? 'PDF Attached ✓'
                                  : 'Attach PDF Notes'}
                              </span>
                              <input type="file" accept="application/pdf" onChange={handlePdfSelect} className="hidden" />
                            </label>

                            <button type="submit" disabled={uploadingPdf} className="es-btn-primary whitespace-nowrap shrink-0">
                              Save Lecture
                            </button>
                          </div>
                        </form>
                      )}

                      {!activeChapterId ? (
                        <p className="text-xs text-slate-500">Select or create a chapter to view lectures.</p>
                      ) : topics.length === 0 ? (
                        <p className="text-xs text-slate-500">No lectures uploaded in this chapter yet.</p>
                      ) : (
                        <div className="space-y-2.5">
                          {topics.map((top, i) => (
                            <div key={top.topicId} className="p-3.5 rounded-xl bg-[#070C17]/90 border border-sky-400/15 flex flex-wrap items-center justify-between gap-3">
                              <p className="text-xs font-bold text-white">
                                <span className="text-sky-400 mr-2">#{i + 1}</span>
                                {top.title}
                              </p>

                              <div className="flex items-center gap-2">
                                {top.videoUrl && (
                                  <button onClick={() => setPlayingTopic(top)} className="es-btn-primary py-1.5 flex items-center gap-1.5 whitespace-nowrap shrink-0">
                                    <Video className="w-3.5 h-3.5" />
                                    <span>Watch Video</span>
                                  </button>
                                )}

                                {top.notesPdfUrl && (
                                  <a
                                    href={resolveFileUrl(top.notesPdfUrl)}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-400/15 border border-sky-400/30 text-sky-200 text-xs font-bold hover:bg-sky-400/25 whitespace-nowrap shrink-0"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                    <span>PDF Notes</span>
                                  </a>
                                )}

                                {canEditSelectedBatch && (
                                  <button
                                    onClick={() => handleDeleteTopic(top.topicId)}
                                    title="Delete Lecture"
                                    className="p-2 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 transition cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}