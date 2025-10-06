package com.example.quiz.repository;

import com.example.quiz.entity.Quiz;
import com.example.quiz.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface QuizRepository extends JpaRepository<Quiz, Long> {
    List<Quiz> findByCreator(User creator);
    List<Quiz> findAllByOrderByCreatedAtDesc();
}