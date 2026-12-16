package com.esfoundation.backend.service;

import com.esfoundation.backend.enums.Role;
import com.esfoundation.backend.exception.ResourceNotFoundException;
import com.esfoundation.backend.model.TestAttempt;
import com.esfoundation.backend.model.TestQuestion;
import com.esfoundation.backend.model.TestSeries;
import com.esfoundation.backend.model.User;
import com.esfoundation.backend.repository.TestAttemptRepository;
import com.esfoundation.backend.repository.TestQuestionRepository;
import com.esfoundation.backend.repository.TestSeriesRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.security.Principal;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class TestSeriesService {

    private final TestSeriesRepository testSeriesRepository;
    private final TestQuestionRepository testQuestionRepository;
    private final TestAttemptRepository testAttemptRepository;
    private final BatchAccessService batchAccessService;

    public TestSeries createTest(Map<String, Object> body) {
        String title = String.valueOf(body.getOrDefault("title", "")).trim();
        if (title.isEmpty()) {
            throw new IllegalArgumentException("Test title is required");
        }

        String examCategory = String.valueOf(body.getOrDefault("examCategory", body.getOrDefault("exam", "JEE"))).trim();
        Integer durationMinutes = 60;
        if (body.get("durationMinutes") != null) {
            durationMinutes = Integer.valueOf(String.valueOf(body.get("durationMinutes")));
        }

        Long courseId = null;
        if (body.get("courseId") != null && !String.valueOf(body.get("courseId")).isBlank()) {
            courseId = Long.valueOf(String.valueOf(body.get("courseId")));
        }

        TestSeries testSeries = TestSeries.builder()
                .title(title)
                .examCategory(examCategory)
                .courseId(courseId)
                .durationMinutes(durationMinutes)
                .build();

        return testSeriesRepository.save(testSeries);
    }

    public List<TestSeries> getTests(String exam, Long courseId, Principal principal) {
        List<TestSeries> baseList = (exam != null && !exam.isBlank())
                ? testSeriesRepository.findByExamCategoryIgnoreCase(exam.trim())
                : testSeriesRepository.findAll();

        if (courseId != null) {
            baseList = baseList.stream()
                    .filter(t -> courseId.equals(t.getCourseId()))
                    .toList();
        }

        User user = batchAccessService.resolveUser(principal);
        if (user.getRole() == Role.ADMIN || user.getRole() == Role.TEACHER) {
            return baseList;
        }

        List<Long> enrolledIds = batchAccessService.getEnrolledCourseIds(user.getUserId());
        return baseList.stream()
                .filter(t -> t.getCourseId() != null && enrolledIds.contains(t.getCourseId()))
                .toList();
    }

    @Transactional
    public void deleteTest(Long testId) {
        if (!testSeriesRepository.existsById(testId)) {
            throw new ResourceNotFoundException("Test not found with id: " + testId);
        }
        List<TestQuestion> questions = testQuestionRepository.findByTestSeries_TestId(testId);
        testQuestionRepository.deleteAll(questions);
        testSeriesRepository.deleteById(testId);
    }

    public TestQuestion addQuestion(Long testId, Map<String, Object> body) {
        TestSeries testSeries = testSeriesRepository.findById(testId)
                .orElseThrow(() -> new ResourceNotFoundException("Test not found with id: " + testId));

        String questionType = String.valueOf(body.getOrDefault("questionType", "SINGLE")).trim().toUpperCase();
        if (!"MULTIPLE".equals(questionType)) {
            questionType = "SINGLE";
        }

        String questionText = String.valueOf(body.getOrDefault("questionText", "")).trim();
        String optionA = String.valueOf(body.getOrDefault("optionA", "")).trim();
        String optionB = String.valueOf(body.getOrDefault("optionB", "")).trim();
        String optionC = String.valueOf(body.getOrDefault("optionC", "")).trim();
        String optionD = String.valueOf(body.getOrDefault("optionD", "")).trim();
        String correctOption = String.valueOf(body.getOrDefault("correctOption", "A")).trim().toUpperCase();

        Integer marks = 4;
        if (body.get("marks") != null) {
            marks = Integer.valueOf(String.valueOf(body.get("marks")));
        }

        TestQuestion question = TestQuestion.builder()
                .testSeries(testSeries)
                .questionType(questionType)
                .questionText(questionText)
                .optionA(optionA)
                .optionB(optionB)
                .optionC(optionC)
                .optionD(optionD)
                .correctOption(correctOption)
                .marks(marks)
                .build();

        return testQuestionRepository.save(question);
    }

    public void deleteQuestion(Long questionId) {
        if (!testQuestionRepository.existsById(questionId)) {
            throw new ResourceNotFoundException("Question not found with id: " + questionId);
        }
        testQuestionRepository.deleteById(questionId);
    }

    // Student attempt view (hides correctOption + enforces batch enrollment)
    public List getQuestionsForTest(Long testId, Principal principal) {
        TestSeries testSeries = testSeriesRepository.findById(testId)
                .orElseThrow(() -> new ResourceNotFoundException("Test not found with id: " + testId));
        batchAccessService.requireCourseAccess(principal, testSeries.getCourseId());

        List<TestQuestion> questions = testQuestionRepository.findByTestSeries_TestId(testId);
        List resultList = new ArrayList();

        for (TestQuestion q : questions) {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("questionId", q.getQuestionId());
            item.put("questionType", q.getQuestionType() != null ? q.getQuestionType() : "SINGLE");
            item.put("questionText", q.getQuestionText());
            item.put("optionA", q.getOptionA());
            item.put("optionB", q.getOptionB());
            item.put("optionC", q.getOptionC());
            item.put("optionD", q.getOptionD());
            item.put("marks", q.getMarks());
            resultList.add(item);
        }

        return resultList;
    }

    // Admin / Teacher view (includes correctOption for review & deletion)
    public List getQuestionsForManage(Long testId) {
        if (!testSeriesRepository.existsById(testId)) {
            throw new ResourceNotFoundException("Test not found with id: " + testId);
        }

        List<TestQuestion> questions = testQuestionRepository.findByTestSeries_TestId(testId);
        List resultList = new ArrayList();

        for (TestQuestion q : questions) {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("questionId", q.getQuestionId());
            item.put("questionType", q.getQuestionType() != null ? q.getQuestionType() : "SINGLE");
            item.put("questionText", q.getQuestionText());
            item.put("optionA", q.getOptionA());
            item.put("optionB", q.getOptionB());
            item.put("optionC", q.getOptionC());
            item.put("optionD", q.getOptionD());
            item.put("correctOption", q.getCorrectOption());
            item.put("marks", q.getMarks());
            resultList.add(item);
        }

        return resultList;
    }

    private String normalizeOptionSet(String raw) {
        if (raw == null || raw.isBlank()) {
            return "";
        }
        String[] parts = raw.split(",");
        List<String> cleaned = new ArrayList<>();
        for (String p : parts) {
            String s = p.trim().toUpperCase();
            if (!s.isEmpty() && !cleaned.contains(s)) {
                cleaned.add(s);
            }
        }
        cleaned.sort(String::compareTo);
        return String.join(",", cleaned);
    }

    public Map submitTest(Long testId, Map<String, Object> body, Principal principal) {
        TestSeries testSeries = testSeriesRepository.findById(testId)
                .orElseThrow(() -> new ResourceNotFoundException("Test not found with id: " + testId));
        batchAccessService.requireCourseAccess(principal, testSeries.getCourseId());

        List<TestQuestion> questions = testQuestionRepository.findByTestSeries_TestId(testId);
        Map<String, Object> answers = new LinkedHashMap<>();

        Object rawAnswersObj = body.get("answers");
        if (rawAnswersObj instanceof Map<?, ?>) {
            Map<?, ?> rawAnswers = (Map<?, ?>) rawAnswersObj;
            for (Map.Entry<?, ?> entry : rawAnswers.entrySet()) {
                answers.put(String.valueOf(entry.getKey()), entry.getValue());
            }
        }

        int score = 0;
        int totalMarks = 0;
        int correctCount = 0;
        int wrongCount = 0;
        List reviewList = new ArrayList();

        for (TestQuestion q : questions) {
            String qType = q.getQuestionType() != null ? q.getQuestionType().trim().toUpperCase() : "SINGLE";
            boolean isMultiple = "MULTIPLE".equals(qType);
            int qMarks = q.getMarks() != null ? q.getMarks() : 4;
            int negativePenalty = isMultiple ? 2 : 1;
            totalMarks += qMarks;

            Object selectedObj = answers.get(String.valueOf(q.getQuestionId()));
            String rawSelected = selectedObj != null ? String.valueOf(selectedObj).trim().toUpperCase() : "";
            String selected = isMultiple ? normalizeOptionSet(rawSelected) : rawSelected;
            String correctOpt = isMultiple
                    ? normalizeOptionSet(q.getCorrectOption())
                    : (q.getCorrectOption() != null ? q.getCorrectOption().trim().toUpperCase() : "");

            String status = "UNATTEMPTED";
            if (!selected.isEmpty()) {
                if (selected.equals(correctOpt)) {
                    score += qMarks;
                    correctCount++;
                    status = "CORRECT";
                } else {
                    score -= negativePenalty;
                    wrongCount++;
                    status = "WRONG";
                }
            }

            Map<String, Object> reviewItem = new LinkedHashMap<>();
            reviewItem.put("questionId", q.getQuestionId());
            reviewItem.put("questionType", qType);
            reviewItem.put("questionText", q.getQuestionText());
            reviewItem.put("optionA", q.getOptionA());
            reviewItem.put("optionB", q.getOptionB());
            reviewItem.put("optionC", q.getOptionC());
            reviewItem.put("optionD", q.getOptionD());
            reviewItem.put("selectedOption", selected);
            reviewItem.put("correctOption", correctOpt);
            reviewItem.put("penalty", negativePenalty);
            reviewItem.put("status", status);
            reviewItem.put("marks", qMarks);
            reviewList.add(reviewItem);
        }

        String email = principal != null ? principal.getName() : "student@esfoundation.com";
        String studentName = email;

        TestAttempt attempt = TestAttempt.builder()
                .testId(testId)
                .testTitle(testSeries.getTitle())
                .studentEmail(email)
                .studentName(studentName)
                .score(score)
                .totalMarks(totalMarks)
                .correctAnswers(correctCount)
                .wrongAnswers(wrongCount)
                .totalQuestions(questions.size())
                .build();
        testAttemptRepository.save(attempt);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("testId", testId);
        result.put("testTitle", testSeries.getTitle());
        result.put("totalQuestions", questions.size());
        result.put("correctAnswers", correctCount);
        result.put("wrongAnswers", wrongCount);
        result.put("score", score);
        result.put("totalMarks", totalMarks);
        result.put("review", reviewList);
        return result;
    }

    public List<TestAttempt> getLeaderboard(Long testId, Principal principal) {
        TestSeries testSeries = testSeriesRepository.findById(testId)
                .orElseThrow(() -> new ResourceNotFoundException("Test not found with id: " + testId));
        batchAccessService.requireCourseAccess(principal, testSeries.getCourseId());
        return testAttemptRepository.findByTestIdOrderByScoreDescSubmittedAtAsc(testId);
    }

    public List<TestAttempt> getMyAttempts(Principal principal) {
        if (principal == null) {
            return new ArrayList<>();
        }
        return testAttemptRepository.findByStudentEmailIgnoreCaseOrderBySubmittedAtDesc(principal.getName());
    }
}