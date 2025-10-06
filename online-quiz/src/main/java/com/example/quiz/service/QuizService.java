package com.example.quiz.service;

import com.example.quiz.dto.QuizDto;
import com.example.quiz.dto.QuestionDto;
import com.example.quiz.entity.Quiz;
import com.example.quiz.entity.Question;
import com.example.quiz.entity.User;
import com.example.quiz.exception.CustomExceptions;
import com.example.quiz.repository.QuizRepository;
import com.example.quiz.repository.QuestionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class QuizService {
    
    private final QuizRepository quizRepository;
    private final QuestionRepository questionRepository;
    private final UserService userService;
    
    @Autowired
    public QuizService(QuizRepository quizRepository, QuestionRepository questionRepository, UserService userService) {
        this.quizRepository = quizRepository;
        this.questionRepository = questionRepository;
        this.userService = userService;
    }
    
    public QuizDto createQuiz(QuizDto quizDto, String username) {
        User creator = userService.findByUsername(username);
        
        Quiz quiz = new Quiz();
        quiz.setTitle(quizDto.getTitle());
        quiz.setDescription(quizDto.getDescription());
        quiz.setCreator(creator);
        
        Quiz savedQuiz = quizRepository.save(quiz);
        
        // Save questions
        List<Question> questions = quizDto.getQuestions().stream()
            .map(questionDto -> {
                Question question = new Question();
                question.setQuestionText(questionDto.getQuestionText());
                question.setOptionA(questionDto.getOptionA());
                question.setOptionB(questionDto.getOptionB());
                question.setOptionC(questionDto.getOptionC());
                question.setOptionD(questionDto.getOptionD());
                question.setCorrectAnswer(questionDto.getCorrectAnswer());
                question.setQuiz(savedQuiz);
                return question;
            })
            .collect(Collectors.toList());
        
        questionRepository.saveAll(questions);
        
        return convertToDto(savedQuiz, questions);
    }
    
    public List<QuizDto> getAllQuizzes() {
        List<Quiz> quizzes = quizRepository.findAllByOrderByCreatedAtDesc();
        return quizzes.stream()
            .map(quiz -> convertToDto(quiz, questionRepository.findByQuiz(quiz)))
            .collect(Collectors.toList());
    }
    
    public QuizDto getQuizById(Long id) {
        Quiz quiz = quizRepository.findById(id)
            .orElseThrow(() -> new CustomExceptions.QuizNotFoundException("Quiz not found"));
        
        List<Question> questions = questionRepository.findByQuiz(quiz);
        return convertToDto(quiz, questions);
    }
    
    public QuizDto updateQuiz(Long id, QuizDto quizDto, String username) {
        Quiz existingQuiz = quizRepository.findById(id)
            .orElseThrow(() -> new CustomExceptions.QuizNotFoundException("Quiz not found"));
        
        // Check if user is the creator
        if (!existingQuiz.getCreator().getUsername().equals(username)) {
            throw new CustomExceptions.UnauthorizedAccessException("Only the creator can update this quiz");
        }
        
        existingQuiz.setTitle(quizDto.getTitle());
        existingQuiz.setDescription(quizDto.getDescription());
        
        // Delete existing questions and add new ones
        questionRepository.deleteByQuiz(existingQuiz);
        
        List<Question> newQuestions = quizDto.getQuestions().stream()
            .map(questionDto -> {
                Question question = new Question();
                question.setQuestionText(questionDto.getQuestionText());
                question.setOptionA(questionDto.getOptionA());
                question.setOptionB(questionDto.getOptionB());
                question.setOptionC(questionDto.getOptionC());
                question.setOptionD(questionDto.getOptionD());
                question.setCorrectAnswer(questionDto.getCorrectAnswer());
                question.setQuiz(existingQuiz);
                return question;
            })
            .collect(Collectors.toList());
        
        questionRepository.saveAll(newQuestions);
        Quiz savedQuiz = quizRepository.save(existingQuiz);
        
        return convertToDto(savedQuiz, newQuestions);
    }
    
    public void deleteQuiz(Long id, String username) {
        Quiz quiz = quizRepository.findById(id)
            .orElseThrow(() -> new CustomExceptions.QuizNotFoundException("Quiz not found"));
        
        // Check if user is the creator
        if (!quiz.getCreator().getUsername().equals(username)) {
            throw new CustomExceptions.UnauthorizedAccessException("Only the creator can delete this quiz");
        }
        
        quizRepository.delete(quiz);
    }
    
    public List<QuizDto> getQuizzesByUser(String username) {
        User user = userService.findByUsername(username);
        List<Quiz> quizzes = quizRepository.findByCreator(user);
        
        return quizzes.stream()
            .map(quiz -> convertToDto(quiz, questionRepository.findByQuiz(quiz)))
            .collect(Collectors.toList());
    }
    
    private QuizDto convertToDto(Quiz quiz, List<Question> questions) {
        QuizDto dto = new QuizDto();
        dto.setId(quiz.getId());
        dto.setTitle(quiz.getTitle());
        dto.setDescription(quiz.getDescription());
        dto.setCreatorUsername(quiz.getCreator().getUsername());
        
        List<QuestionDto> questionDtos = questions.stream()
            .map(this::convertQuestionToDto)
            .collect(Collectors.toList());
        
        dto.setQuestions(questionDtos);
        return dto;
    }
    
    private QuestionDto convertQuestionToDto(Question question) {
        QuestionDto dto = new QuestionDto();
        dto.setId(question.getId());
        dto.setQuestionText(question.getQuestionText());
        dto.setOptionA(question.getOptionA());
        dto.setOptionB(question.getOptionB());
        dto.setOptionC(question.getOptionC());
        dto.setOptionD(question.getOptionD());
        dto.setCorrectAnswer(question.getCorrectAnswer());
        return dto;
    }
}