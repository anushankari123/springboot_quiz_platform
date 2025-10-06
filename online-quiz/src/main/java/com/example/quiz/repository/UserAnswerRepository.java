package com.example.quiz.repository;

import com.example.quiz.entity.UserAnswer;
import com.example.quiz.entity.User;
import com.example.quiz.entity.Quiz;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface UserAnswerRepository extends JpaRepository<UserAnswer, Long> {
    
    @Query("SELECT ua FROM UserAnswer ua WHERE ua.user = :user AND ua.question.quiz = :quiz")
    List<UserAnswer> findByUserAndQuiz(@Param("user") User user, @Param("quiz") Quiz quiz);
    
    @Query("SELECT ua.user, COUNT(ua) as totalAnswers, SUM(CASE WHEN ua.isCorrect = true THEN 1 ELSE 0 END) as correctAnswers " +
           "FROM UserAnswer ua GROUP BY ua.user ORDER BY correctAnswers DESC, totalAnswers DESC")
    List<Object[]> findLeaderboardData();
}