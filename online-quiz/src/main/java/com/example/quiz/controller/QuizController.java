package com.example.quiz.controller;

import com.example.quiz.dto.QuizDto;
import com.example.quiz.service.QuizService;
import com.example.quiz.service.QuestionService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/quizzes")
@CrossOrigin(origins = "*")
public class QuizController {
    
    private final QuizService quizService;
    private final QuestionService questionService;
    
    @Autowired
    public QuizController(QuizService quizService, QuestionService questionService) {
        this.quizService = quizService;
        this.questionService = questionService;
    }
    
    @PostMapping
    public ResponseEntity<QuizDto> createQuiz(@Valid @RequestBody QuizDto quizDto, HttpSession session) {
        String username = (String) session.getAttribute("username");
        if (username == null) {
            return ResponseEntity.status(401).build();
        }
        
        QuizDto createdQuiz = quizService.createQuiz(quizDto, username);
        return ResponseEntity.ok(createdQuiz);
    }
    
    @GetMapping
    public ResponseEntity<List<QuizDto>> getAllQuizzes() {
        List<QuizDto> quizzes = quizService.getAllQuizzes();
        return ResponseEntity.ok(quizzes);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<QuizDto> getQuizById(@PathVariable Long id) {
        QuizDto quiz = quizService.getQuizById(id);
        return ResponseEntity.ok(quiz);
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<QuizDto> updateQuiz(@PathVariable Long id, 
                                             @Valid @RequestBody QuizDto quizDto, 
                                             HttpSession session) {
        String username = (String) session.getAttribute("username");
        if (username == null) {
            return ResponseEntity.status(401).build();
        }
        
        QuizDto updatedQuiz = quizService.updateQuiz(id, quizDto, username);
        return ResponseEntity.ok(updatedQuiz);
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteQuiz(@PathVariable Long id, HttpSession session) {
        String username = (String) session.getAttribute("username");
        if (username == null) {
            return ResponseEntity.status(401).build();
        }
        
        quizService.deleteQuiz(id, username);
        return ResponseEntity.ok(Map.of("message", "Quiz deleted successfully"));
    }
    
    @GetMapping("/my")
    public ResponseEntity<List<QuizDto>> getMyQuizzes(HttpSession session) {
        String username = (String) session.getAttribute("username");
        if (username == null) {
            return ResponseEntity.status(401).build();
        }
        
        List<QuizDto> quizzes = quizService.getQuizzesByUser(username);
        return ResponseEntity.ok(quizzes);
    }
    
    @PostMapping("/questions/{questionId}/answer")
    public ResponseEntity<Map<String, Object>> submitAnswer(@PathVariable Long questionId,
                                                           @RequestBody Map<String, String> request,
                                                           HttpSession session) {
        String username = (String) session.getAttribute("username");
        if (username == null) {
            return ResponseEntity.status(401).build();
        }
        
        String selectedAnswer = request.get("selectedAnswer");
        Map<String, Object> result = questionService.submitAnswer(questionId, selectedAnswer, username);
        return ResponseEntity.ok(result);
    }
}