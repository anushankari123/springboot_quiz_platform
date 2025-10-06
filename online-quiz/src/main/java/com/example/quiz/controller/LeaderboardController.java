package com.example.quiz.controller;

import com.example.quiz.dto.LeaderboardDto;
import com.example.quiz.entity.User;
import com.example.quiz.repository.UserAnswerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.stream.IntStream;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/leaderboard")
@CrossOrigin(origins = "*")
public class LeaderboardController {
    
    private final UserAnswerRepository userAnswerRepository;
    
    @Autowired
    public LeaderboardController(UserAnswerRepository userAnswerRepository) {
        this.userAnswerRepository = userAnswerRepository;
    }
    
    @GetMapping
    public ResponseEntity<List<LeaderboardDto>> getLeaderboard() {
        List<Object[]> leaderboardData = userAnswerRepository.findLeaderboardData();
        
        List<LeaderboardDto> leaderboard = IntStream.range(0, leaderboardData.size())
            .mapToObj(index -> {
                Object[] data = leaderboardData.get(index);
                User user = (User) data[0];
                Long totalAnswers = ((Number) data[1]).longValue();
                Long correctAnswers = ((Number) data[2]).longValue();
                
                LeaderboardDto dto = new LeaderboardDto(user.getUsername(), totalAnswers, correctAnswers);
                dto.setRank(index + 1);
                return dto;
            })
            .collect(Collectors.toList());
        
        return ResponseEntity.ok(leaderboard);
    }
}