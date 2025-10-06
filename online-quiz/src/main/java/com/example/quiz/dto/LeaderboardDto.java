package com.example.quiz.dto;

public class LeaderboardDto {
    
    private String username;
    private Long totalQuestions;
    private Long correctAnswers;
    private Double accuracy;
    private Integer rank;
    
    // Constructors
    public LeaderboardDto() {}
    
    public LeaderboardDto(String username, Long totalQuestions, Long correctAnswers) {
        this.username = username;
        this.totalQuestions = totalQuestions;
        this.correctAnswers = correctAnswers;
        this.accuracy = totalQuestions > 0 ? (correctAnswers * 100.0) / totalQuestions : 0.0;
    }
    
    // Manual Getters and Setters
    public String getUsername() {
        return username;
    }
    
    public void setUsername(String username) {
        this.username = username;
    }
    
    public Long getTotalQuestions() {
        return totalQuestions;
    }
    
    public void setTotalQuestions(Long totalQuestions) {
        this.totalQuestions = totalQuestions;
    }
    
    public Long getCorrectAnswers() {
        return correctAnswers;
    }
    
    public void setCorrectAnswers(Long correctAnswers) {
        this.correctAnswers = correctAnswers;
    }
    
    public Double getAccuracy() {
        return accuracy;
    }
    
    public void setAccuracy(Double accuracy) {
        this.accuracy = accuracy;
    }
    
    public Integer getRank() {
        return rank;
    }
    
    public void setRank(Integer rank) {
        this.rank = rank;
    }
}