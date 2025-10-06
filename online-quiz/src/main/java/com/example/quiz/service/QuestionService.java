package com.example.quiz.service;

import com.example.quiz.entity.User;
import com.example.quiz.entity.Question;
import com.example.quiz.entity.UserAnswer;
import com.example.quiz.exception.CustomExceptions;
import com.example.quiz.repository.QuestionRepository;
import com.example.quiz.repository.UserAnswerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.Map;

@Service
@Transactional
public class QuestionService {
    
    private final QuestionRepository questionRepository;
    private final UserAnswerRepository userAnswerRepository;
    private final UserService userService;
    
    @Autowired
    public QuestionService(QuestionRepository questionRepository, 
                          UserAnswerRepository userAnswerRepository,
                          UserService userService) {
        this.questionRepository = questionRepository;
        this.userAnswerRepository = userAnswerRepository;
        this.userService = userService;
    }
    
    public Map<String, Object> submitAnswer(Long questionId, String selectedAnswer, String username) {
        Question question = questionRepository.findById(questionId)
            .orElseThrow(() -> new CustomExceptions.QuizNotFoundException("Question not found"));
        
        User user = userService.findByUsername(username);
        
        UserAnswer userAnswer = new UserAnswer(user, question, selectedAnswer);
        userAnswerRepository.save(userAnswer);
        
        boolean isCorrect = selectedAnswer.equals(question.getCorrectAnswer());
        
        return Map.of(
            "correct", isCorrect,
            "correctAnswer", question.getCorrectAnswer(),
            "explanation", "The correct answer is " + question.getCorrectAnswer()
        );
    }
}