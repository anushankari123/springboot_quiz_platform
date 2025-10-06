import React, { useState, useEffect } from 'react';

// API Base URL - adjust according to your backend
const API_BASE_URL = 'http://localhost:8080/api';

// Auth Service
const authService = {
  async register(userData) {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(userData)
    });
    return response.json();
  },

  async login(credentials) {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(credentials)
    });
    return response.json();
  },

  async logout() {
    const response = await fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
      credentials: 'include'
    });
    return response.json();
  },

  async getCurrentUser() {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      credentials: 'include'
    });
    return response.json();
  }
};

// Quiz Service
const quizService = {
  async getAllQuizzes() {
    const response = await fetch(`${API_BASE_URL}/quizzes`, {
      credentials: 'include'
    });
    return response.json();
  },

  async getQuizById(id) {
    const response = await fetch(`${API_BASE_URL}/quizzes/${id}`, {
      credentials: 'include'
    });
    return response.json();
  },

  async createQuiz(quizData) {
  try {
    const response = await fetch(`${API_BASE_URL}/quizzes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(quizData)
    });

    if (!response.ok) {
      let errorMessage = `HTTP error! status: ${response.status}`;
      try {
        const errorData = await response.json();
        errorMessage = errorData.error || errorData.message || errorMessage;
      } catch (e) {
        // If response is not JSON, use status text
        errorMessage = response.statusText || errorMessage;
      }
      throw new Error(errorMessage);
    }

    return await response.json();
  } catch (error) {
    console.error('Quiz creation failed:', error);
    throw error;
  }
},

  async getMyQuizzes() {
    const response = await fetch(`${API_BASE_URL}/quizzes/my`, {
      credentials: 'include'
    });
    return response.json();
  },

  async submitAnswer(questionId, selectedAnswer) {
    const response = await fetch(`${API_BASE_URL}/quizzes/questions/${questionId}/answer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ selectedAnswer })
    });
    return response.json();
  }
};

// Leaderboard Service
const leaderboardService = {
  async getLeaderboard() {
    const response = await fetch(`${API_BASE_URL}/leaderboard`, {
      credentials: 'include'
    });
    return response.json();
  }
};

// CAPTCHA Component - Add this before the Login component
const CaptchaChallenge = ({ onVerify, onCancel }) => {
  const [captchaText, setCaptchaText] = useState('');
  const [userInput, setUserInput] = useState('');
  const [error, setError] = useState('');

  // Generate random CAPTCHA text
  useEffect(() => {
    generateCaptcha();
  }, []);

  const generateCaptcha = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    let text = '';
    for (let i = 0; i < 6; i++) {
      text += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaText(text);
    setUserInput('');
    setError('');
  };

  const handleVerify = () => {
    if (userInput.toUpperCase() === captchaText.toUpperCase()) {
      onVerify();
    } else {
      setError('CAPTCHA verification failed. Please try again.');
      generateCaptcha();
    }
  };

  // Function to draw CAPTCHA image
  const drawCaptcha = (canvas) => {
    if (!canvas || !captchaText) return;
    
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    
    // Clear canvas
    ctx.fillStyle = '#f8f9fa';
    ctx.fillRect(0, 0, width, height);
    
    // Add noise - dots
    for (let i = 0; i < 50; i++) {
      ctx.fillStyle = `rgba(${Math.random() * 100}, ${Math.random() * 100}, ${Math.random() * 100}, 0.3)`;
      ctx.beginPath();
      ctx.arc(Math.random() * width, Math.random() * height, 1, 0, 2 * Math.PI);
      ctx.fill();
    }
    
    // Add noise - lines
    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = `rgba(${Math.random() * 100}, ${Math.random() * 100}, ${Math.random() * 100}, 0.3)`;
      ctx.beginPath();
      ctx.moveTo(Math.random() * width, Math.random() * height);
      ctx.lineTo(Math.random() * width, Math.random() * height);
      ctx.stroke();
    }
    
    // Draw text with distortion
    ctx.font = 'bold 28px Arial';
    ctx.fillStyle = '#495057';
    ctx.textAlign = 'center';
    
    // Add letter spacing and distortion
    const letterSpacing = 25;
    const startX = (width - (captchaText.length - 1) * letterSpacing) / 2;
    
    for (let i = 0; i < captchaText.length; i++) {
      // Add random rotation and position distortion
      ctx.save();
      ctx.translate(startX + i * letterSpacing, height / 2 + 10);
      ctx.rotate((Math.random() - 0.5) * 0.4);
      ctx.fillText(captchaText[i], 0, 0);
      ctx.restore();
    }
  };

  return (
    <div className="modal fade show d-block" style={{backgroundColor: 'rgba(0,0,0,0.5)'}}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Security Verification</h5>
            <button type="button" className="btn-close" onClick={onCancel}></button>
          </div>
          <div className="modal-body text-center">
            <p>Please verify you're not a robot</p>
            
            <div className="mb-3">
              <canvas 
                ref={drawCaptcha}
                width="200" 
                height="60"
                className="border rounded"
              />
            </div>
            
            <div className="mb-3">
              <button 
                type="button" 
                className="btn btn-outline-secondary btn-sm"
                onClick={generateCaptcha}
              >
                🔄 Refresh CAPTCHA
              </button>
            </div>
            
            <div className="mb-3">
              <input
                type="text"
                className="form-control form-control-lg text-center"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder="Enter the text above"
                maxLength="6"
              />
              {error && <div className="text-danger small mt-1">{error}</div>}
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onCancel}>
              Cancel
            </button>
            <button 
              type="button" 
              className="btn btn-primary"
              onClick={handleVerify}
              disabled={!userInput}
            >
              Verify
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Login Component - Full Width
// Login Component - Full Width (Updated with CAPTCHA)
const Login = ({ onLogin, switchToRegister }) => {
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showCaptcha, setShowCaptcha] = useState(false);
  const [captchaVerified, setCaptchaVerified] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Show CAPTCHA if not verified yet
    if (!captchaVerified) {
      setShowCaptcha(true);
      return;
    }

    // Proceed with login after CAPTCHA verification
    setLoading(true);
    try {
      const result = await authService.login(credentials);
      if (result.message === 'Login successful') {
        onLogin(result);
      } else {
        setError(result.error || 'Login failed');
        // Reset CAPTCHA on failed login attempt
        setCaptchaVerified(false);
      }
    } catch (err) {
      setError('Login failed. Please try again.');
      setCaptchaVerified(false);
    } finally {
      setLoading(false);
    }
  };

  const handleCaptchaVerify = () => {
    setCaptchaVerified(true);
    setShowCaptcha(false);
    // Auto-submit the form after CAPTCHA verification
    document.querySelector('form').requestSubmit();
  };

  const handleCaptchaCancel = () => {
    setShowCaptcha(false);
    setCaptchaVerified(false);
  };

  return (
    <div 
      className="d-flex vh-100 vw-100 overflow-hidden" 
      style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
    >
      {showCaptcha && (
        <CaptchaChallenge 
          onVerify={handleCaptchaVerify}
          onCancel={handleCaptchaCancel}
        />
      )}
      
      <div className="container-fluid h-100 p-0 m-0">
        <div className="row h-100 g-0 m-0">
          
          {/* Left Side - Branding */}
          <div className="col-lg-6 d-none d-lg-flex align-items-center justify-content-center text-white">
            <div className="text-center px-4">
              <h1 className="display-3 fw-bold mb-4">Quiz Master</h1>
              <p className="lead fs-4">Create, Share, and Challenge Yourself</p>
              
              <div className="mt-5">
                <div className="row text-center">
                  <div className="col-4">
                    <div className="bg-white bg-opacity-10 rounded p-3">
                      <h3 className="fw-bold">∞</h3>
                      <p className="mb-0">Unlimited Quizzes</p>
                    </div>
                  </div>
                  <div className="col-4">
                    <div className="bg-white bg-opacity-10 rounded p-3">
                      <h3 className="fw-bold">⚡</h3>
                      <p className="mb-0">Real-time Results</p>
                    </div>
                  </div>
                  <div className="col-4">
                    <div className="bg-white bg-opacity-10 rounded p-3">
                      <h3 className="fw-bold">🏆</h3>
                      <p className="mb-0">Global Leaderboard</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Login Form */}
          <div className="col-lg-6 d-flex align-items-center justify-content-center">
            <div className="w-100 p-4 p-lg-5" style={{ maxWidth: '500px' }}>
              <div className="card shadow-lg border-0">
                <div className="card-body p-5">
                  <h2 className="text-center mb-4 fw-bold text-primary">Welcome Back</h2>
                  <p className="text-center text-muted mb-4">
                    Sign in to continue your quiz journey
                  </p>

                  {error && <div className="alert alert-danger">{error}</div>}
                  
                  {captchaVerified && (
                    <div className="alert alert-success d-flex align-items-center">
                      <span className="me-2">✅</span>
                      CAPTCHA verified successfully!
                    </div>
                  )}

                  <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                      <label className="form-label fw-semibold">Username</label>
                      <input
                        type="text"
                        className="form-control form-control-lg"
                        value={credentials.username}
                        onChange={(e) => setCredentials({ ...credentials, username: e.target.value })}
                        required
                        placeholder="Enter your username"
                      />
                    </div>
                    <div className="mb-4">
                      <label className="form-label fw-semibold">Password</label>
                      <input
                        type="password"
                        className="form-control form-control-lg"
                        value={credentials.password}
                        onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                        required
                        placeholder="Enter your password"
                      />
                    </div>
                    
                    <button 
                      type="submit" 
                      className="btn btn-primary btn-lg w-100 mb-4"
                      disabled={loading || !credentials.username || !credentials.password}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2"></span>
                          Signing In...
                        </>
                      ) : captchaVerified ? (
                        'Sign In'
                      ) : (
                        'Verify CAPTCHA to Continue'
                      )}
                    </button>
                  </form>

                  <div className="text-center">
                    <span className="text-muted">Don't have an account? </span>
                    <button 
                      className="btn btn-link p-0 fw-semibold" 
                      onClick={switchToRegister}
                    >
                      Create Account
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

// Register Component - Full Width
const Register = ({ onRegister, switchToLogin }) => {
  const [userData, setUserData] = useState({
    username: '',
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await authService.register(userData);
      if (result.message === 'User registered successfully') {
        onRegister(result);
      } else {
        setError(result.error || 'Registration failed');
      }
    } catch (err) {
      setError('Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 min-vw-100 d-flex overflow-hidden" style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'}}>
      <div className="container-fluid p-0 m-0">
        <div className="row min-vh-100 g-0 m-0">
          {/* Left Side - Branding */}
          <div className="col-lg-7 d-none d-lg-flex align-items-center justify-content-center text-white">
            <div className="text-center px-4">
              <h1 className="display-3 fw-bold mb-4">Join Quiz Master</h1>
              <p className="lead fs-4">Start Creating Amazing Quizzes Today</p>
              <div className="mt-5">
                <div className="row text-center">
                  <div className="col-6">
                    <div className="bg-white bg-opacity-10 rounded p-4">
                      <h3 className="fw-bold">📚</h3>
                      <p className="mb-0">Create Custom Quizzes</p>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="bg-white bg-opacity-10 rounded p-4">
                      <h3 className="fw-bold">🎯</h3>
                      <p className="mb-0">Track Your Progress</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Right Side - Register Form */}
          <div className="col-lg-5 d-flex align-items-center justify-content-center">
            <div className="w-100 p-4 p-lg-5" style={{maxWidth: '500px'}}>
              <div className="card shadow-lg border-0">
                <div className="card-body p-5">
                  <h2 className="text-center mb-4 fw-bold text-primary">Create Account</h2>
                  <p className="text-center text-muted mb-4">Join thousands of quiz creators</p>
                  
                  {error && <div className="alert alert-danger">{error}</div>}
                  
                  <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                      <label className="form-label fw-semibold">Username</label>
                      <input
                        type="text"
                        className="form-control form-control-lg"
                        value={userData.username}
                        onChange={(e) => setUserData({...userData, username: e.target.value})}
                        required
                        placeholder="Choose a username"
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label fw-semibold">Email</label>
                      <input
                        type="email"
                        className="form-control form-control-lg"
                        value={userData.email}
                        onChange={(e) => setUserData({...userData, email: e.target.value})}
                        required
                        placeholder="Enter your email"
                      />
                    </div>
                    <div className="mb-4">
                      <label className="form-label fw-semibold">Password</label>
                      <input
                        type="password"
                        className="form-control form-control-lg"
                        value={userData.password}
                        onChange={(e) => setUserData({...userData, password: e.target.value})}
                        required
                        placeholder="Create a secure password"
                      />
                    </div>
                    <button 
                      type="submit" 
                      className="btn btn-primary btn-lg w-100 mb-4"
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2"></span>
                          Creating Account...
                        </>
                      ) : (
                        'Create Account'
                      )}
                    </button>
                  </form>
                  
                  <div className="text-center">
                    <span className="text-muted">Already have an account? </span>
                    <button 
                      className="btn btn-link p-0 fw-semibold" 
                      onClick={switchToLogin}
                    >
                      Sign In
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
// Navigation Component - Full Width
const Navigation = ({ user, activeTab, setActiveTab, onLogout }) => {
  const [isNavOpen, setIsNavOpen] = useState(false);

  return (
    <nav className="navbar navbar-expand-lg navbar-dark sticky-top" style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', boxShadow: '0 2px 10px rgba(0,0,0,0.1)'}}>
      <div className="container-fluid px-4 px-lg-5">
        <a className="navbar-brand fw-bold fs-3" href="#" onClick={() => setActiveTab('quizzes')}>
          🎯 Quiz Master
        </a>
        
        <button 
          className="navbar-toggler border-0" 
          type="button" 
          onClick={() => setIsNavOpen(!isNavOpen)}
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        
        <div className={`collapse navbar-collapse ${isNavOpen ? 'show' : ''}`}>
          <div className="navbar-nav me-auto">
            <button
              className={`nav-link btn btn-link text-black fw-semibold mx-2 px-3 py-2 rounded ${activeTab === 'quizzes' ? 'bg-white bg-opacity-20' : ''}`}
              onClick={() => {setActiveTab('quizzes'); setIsNavOpen(false);}}
            >
              📚 All Quizzes
            </button>
            <button
              className={`nav-link btn btn-link text-black fw-semibold mx-2 px-3 py-2 rounded ${activeTab === 'create' ? 'bg-white bg-opacity-20' : ''}`}
              onClick={() => {setActiveTab('create'); setIsNavOpen(false);}}
            >
              ➕ Create Quiz
            </button>
            <button
              className={`nav-link btn btn-link text-black fw-semibold mx-2 px-3 py-2 rounded ${activeTab === 'profile' ? 'bg-white bg-opacity-20' : ''}`}
              onClick={() => {setActiveTab('profile'); setIsNavOpen(false);}}
            >
              👤 My Profile
            </button>
            <button
              className={`nav-link btn btn-link text-black fw-semibold mx-2 px-3 py-2 rounded ${activeTab === 'leaderboard' ? 'bg-white bg-opacity-20' : ''}`}
              onClick={() => {setActiveTab('leaderboard'); setIsNavOpen(false);}}
            >
              🏆 Leaderboard
            </button>
          </div>
          <div className="navbar-nav">
            <span className="navbar-text me-3 text-white fw-semibold">
              Welcome, {user.username}! 👋
            </span>
            <button className="btn btn-outline-light" onClick={onLogout}>
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

// Create Quiz Component - Full Width
const CreateQuiz = () => {
  const [quiz, setQuiz] = useState({
    title: '',
    description: '',
    questions: []
  });
  const [currentQuestion, setCurrentQuestion] = useState({
    questionText: '',
    optionA: '',
    optionB: '',
    optionC: '',
    optionD: '',
    correctAnswer: 'A'
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const addQuestion = () => {
    if (!currentQuestion.questionText || !currentQuestion.optionA || 
        !currentQuestion.optionB || !currentQuestion.optionC || !currentQuestion.optionD) {
      alert('Please fill all question fields');
      return;
    }

    setQuiz({
      ...quiz,
      questions: [...quiz.questions, {...currentQuestion}]
    });
    setCurrentQuestion({
      questionText: '',
      optionA: '',
      optionB: '',
      optionC: '',
      optionD: '',
      correctAnswer: 'A'
    });
  };

  const removeQuestion = (index) => {
    setQuiz({
      ...quiz,
      questions: quiz.questions.filter((_, i) => i !== index)
    });
  };

  const handleSubmit = async () => {
    if (quiz.questions.length === 0) {
      setError('Please add at least one question');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const quizData = {
        title: quiz.title.trim(),
        description: quiz.description.trim(),
        questions: quiz.questions.map(q => ({
          questionText: q.questionText.trim(),
          optionA: q.optionA.trim(),
          optionB: q.optionB.trim(),
          optionC: q.optionC.trim(),
          optionD: q.optionD.trim(),
          correctAnswer: q.correctAnswer
        }))
      };

      const result = await quizService.createQuiz(quizData);
      
      if (result.id) {
        setSuccess('Quiz created successfully! 🎉');
        setQuiz({ title: '', description: '', questions: [] });
      } else {
        setError(result.error || 'Failed to create quiz');
      }
    } catch (err) {
      setError(err.message || 'Failed to create quiz. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)', minHeight: '100vh'}}>
      <div className="container-fluid px-4 py-4">
        <div className="row">
          {/* Main Content */}
          <div className="col-lg-8">
            <div className="card shadow-lg border-0 h-100">
              <div className="card-header text-white text-center py-4" style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'}}>
                <h2 className="mb-0">✨ Create New Quiz</h2>
                <p className="mb-0 mt-2 opacity-75">Build engaging quizzes to challenge others</p>
              </div>
              <div className="card-body p-4">
                {success && (
                  <div className="alert alert-success alert-dismissible fade show">
                    <strong>{success}</strong>
                    <button type="button" className="btn-close" onClick={() => setSuccess('')}></button>
                  </div>
                )}
                {error && (
                  <div className="alert alert-danger alert-dismissible fade show">
                    <strong>{error}</strong>
                    <button type="button" className="btn-close" onClick={() => setError('')}></button>
                  </div>
                )}
                
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">Quiz Title *</label>
                    <input
                      type="text"
                      className="form-control form-control-lg"
                      value={quiz.title}
                      onChange={(e) => setQuiz({...quiz, title: e.target.value})}
                      placeholder="Enter an engaging quiz title"
                      required
                    />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">Description</label>
                    <input
                      type="text"
                      className="form-control form-control-lg"
                      value={quiz.description}
                      onChange={(e) => setQuiz({...quiz, description: e.target.value})}
                      placeholder="Brief description of your quiz"
                    />
                  </div>
                </div>

                <div className="card border-primary mt-4">
                  <div className="card-header bg-primary bg-opacity-10">
                    <h5 className="mb-0 text-primary">➕ Add New Question</h5>
                  </div>
                  <div className="card-body">
                    <div className="mb-3">
                      <label className="form-label fw-bold">Question Text *</label>
                      <textarea
                        className="form-control"
                        rows="2"
                        value={currentQuestion.questionText}
                        onChange={(e) => setCurrentQuestion({...currentQuestion, questionText: e.target.value})}
                        placeholder="Type your question here..."
                      />
                    </div>
                    <div className="row">
                      {['A', 'B', 'C', 'D'].map(option => (
                        <div key={option} className="col-md-6 mb-3">
                          <label className="form-label fw-semibold">Option {option} *</label>
                          <input
                            type="text"
                            className="form-control"
                            value={currentQuestion[`option${option}`]}
                            onChange={(e) => setCurrentQuestion({
                              ...currentQuestion, 
                              [`option${option}`]: e.target.value
                            })}
                            placeholder={`Enter option ${option}`}
                          />
                        </div>
                      ))}
                    </div>
                    <div className="row align-items-end">
                      <div className="col-md-6">
                        <label className="form-label fw-bold text-success">Correct Answer *</label>
                        <select
                          className="form-select form-select-lg"
                          value={currentQuestion.correctAnswer}
                          onChange={(e) => setCurrentQuestion({
                            ...currentQuestion, 
                            correctAnswer: e.target.value
                          })}
                        >
                          <option value="A">Option A</option>
                          <option value="B">Option B</option>
                          <option value="C">Option C</option>
                          <option value="D">Option D</option>
                        </select>
                      </div>
                      <div className="col-md-6">
                        <button 
                          type="button" 
                          className="btn btn-success btn-lg w-100"
                          onClick={addQuestion}
                          disabled={!currentQuestion.questionText || 
                                   !currentQuestion.optionA || 
                                   !currentQuestion.optionB || 
                                   !currentQuestion.optionC || 
                                   !currentQuestion.optionD}
                        >
                          ➕ Add Question
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="col-lg-4">
            <div className="card shadow border-0">
              <div className="card-header bg-info text-white">
                <h5 className="mb-0">📝 Quiz Summary</h5>
              </div>
              <div className="card-body">
                <div className="text-center mb-3">
                  <h3 className="text-primary">{quiz.questions.length}</h3>
                  <p className="text-muted">Question{quiz.questions.length !== 1 ? 's' : ''} Added</p>
                </div>
                
                <div className="d-grid gap-2">
                  <button 
                    type="button" 
                    className="btn btn-primary btn-lg" 
                    disabled={loading || quiz.questions.length === 0 || !quiz.title.trim()}
                    onClick={handleSubmit}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Creating Quiz...
                      </>
                    ) : (
                      <>🚀 Create Quiz</>
                    )}
                  </button>
                </div>

                <div className="mt-4" style={{maxHeight: '400px', overflowY: 'auto'}}>
                  {quiz.questions.map((q, index) => (
                    <div key={index} className="card mb-2 border-start border-primary border-3">
                      <div className="card-body p-3">
                        <div className="d-flex justify-content-between align-items-start">
                          <div className="flex-grow-1">
                            <h6 className="fw-bold mb-1">Q{index + 1}</h6>
                            <p className="small mb-2">{q.questionText}</p>
                            <span className="badge bg-success">Answer: {q.correctAnswer}</span>
                          </div>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => removeQuestion(index)}
                            title="Remove question"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {quiz.questions.length === 0 && (
                    <div className="text-center text-muted py-4">
                      <p>No questions added yet. Start by adding your first question!</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Quiz List Component - Full Width
const QuizList = ({ setActiveQuiz }) => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadQuizzes();
  }, []);

  const loadQuizzes = async () => {
    try {
      const data = await quizService.getAllQuizzes();
      setQuizzes(data);
    } catch (err) {
      console.error('Failed to load quizzes');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-vh-100 min-vw-100 d-flex align-items-center justify-content-center" style={{background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'}}>
        <div className="text-center">
          <div className="spinner-border text-primary" style={{width: '4rem', height: '4rem'}}>
            <span className="visually-hidden">Loading quizzes...</span>
          </div>
          <div className="mt-3 fs-5">Loading amazing quizzes...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-vh-100 min-vw-100" style={{background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'}}>
      <div className="container-fluid px-4 py-4">
        <div className="text-center mb-5">
          <h1 className="display-4 fw-bold text-primary">📚 Discover Quizzes</h1>
          <p className="lead text-muted">Challenge yourself with these amazing quizzes created by our community</p>
        </div>
        
        <div className="row g-4">
          {quizzes.map(quiz => (
            <div key={quiz.id} className="col-12 col-sm-6 col-lg-4 col-xl-3">
              <div className="card h-100 shadow-sm border-0 hover-lift" style={{transition: 'transform 0.2s'}}>
                <div className="card-header text-white text-center py-3" style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'}}>
                  <h5 className="card-title mb-0 fw-bold">{quiz.title}</h5>
                </div>
                <div className="card-body d-flex flex-column">
                  <p className="card-text flex-grow-1">{quiz.description || 'No description provided'}</p>
                  <div className="mb-3">
                    <small className="text-muted d-block">
                      <strong>📝 Created by:</strong> {quiz.creatorName}
                    </small>
                    <small className="text-muted d-block">
                      <strong>❓ Questions:</strong> {quiz.questions?.length || 0}
                    </small>
                  </div>
                  <button
                    className="btn btn-primary btn-lg w-100"
                    onClick={() => setActiveQuiz(quiz)}
                  >
                    🎯 Take Quiz
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {quizzes.length === 0 && (
          <div className="text-center py-5">
            <div className="card mx-auto shadow" style={{maxWidth: '500px'}}>
              <div className="card-body py-5">
                <h4 className="text-muted mb-3">📭 No Quizzes Yet</h4>
                <p className="text-muted">Be the first to create an amazing quiz for the community!</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Quiz Taking Component - Full Width
const QuizTaking = ({ quiz, onFinish }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [lastResult, setLastResult] = useState(null);

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / quiz.questions.length) * 100;

  const submitAnswer = async () => {
    if (!selectedAnswer) {
      alert('Please select an answer');
      return;
    }

    try {
      const result = await quizService.submitAnswer(currentQuestion.id, selectedAnswer);
      setLastResult(result);
      setShowResult(true);
      setAnswers({
        ...answers,
        [currentQuestion.id]: {
          selected: selectedAnswer,
          correct: result.correct,
          correctAnswer: result.correctAnswer
        }
      });
    } catch (err) {
      console.error('Failed to submit answer');
    }
  };

  const nextQuestion = () => {
    setSelectedAnswer('');
    setShowResult(false);
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      onFinish();
    }
  };

  return (
    <div className="min-vh-100 min-vw-100" style={{background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'}}>
      <div className="container-fluid px-4 py-4">
        <div className="row justify-content-center">
          <div className="col-12 col-xl-10">
            <div className="card shadow-lg border-0">
              <div className="card-header text-white py-4" style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'}}>
                <div className="text-center mb-3">
                  <h3 className="fw-bold mb-2">{quiz.title}</h3>
                  <p className="mb-0 opacity-75">Question {currentQuestionIndex + 1} of {quiz.questions.length}</p>
                </div>
                <div className="progress" style={{height: '8px'}}>
                  <div
                    className="progress-bar bg-warning"
                    style={{width: `${progress}%`}}
                  />
                </div>
              </div>
              <div className="card-body p-5">
                <div className="row">
                  <div className="col-lg-8 mx-auto">
                    <h4 className="mb-4 text-center">{currentQuestion.questionText}</h4>
                    
                    {!showResult ? (
                      <div>
                        <div className="row g-3">
                          {['A', 'B', 'C', 'D'].map(option => (
                            <div key={option} className="col-md-6">
                              <div 
                                className={`card h-100 border-2 cursor-pointer ${selectedAnswer === option ? 'border-primary bg-primary bg-opacity-10' : 'border-light'}`}
                                style={{cursor: 'pointer', transition: 'all 0.2s'}}
                                onClick={() => setSelectedAnswer(option)}
                              >
                                <div className="card-body p-4 text-center">
                                  <div className="form-check d-flex align-items-center justify-content-center">
                                    <input
                                      className="form-check-input me-3"
                                      type="radio"
                                      name="answer"
                                      value={option}
                                      checked={selectedAnswer === option}
                                      onChange={() => setSelectedAnswer(option)}
                                    />
                                    <div>
                                      <strong className="fs-5 text-primary">{option}.</strong>
                                      <p className="mb-0 mt-1">{currentQuestion[`option${option}`]}</p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="text-center mt-5">
                          <button 
                            className="btn btn-primary btn-lg px-5 py-3" 
                            onClick={submitAnswer}
                            disabled={!selectedAnswer}
                          >
                            🚀 Submit Answer
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center">
                        <div className={`alert ${lastResult.correct ? 'alert-success' : 'alert-danger'} py-4`}>
                          <div className="fs-1 mb-3">
                            {lastResult.correct ? '🎉' : '❌'}
                          </div>
                          <h4>{lastResult.correct ? 'Correct!' : 'Incorrect!'}</h4>
                          {!lastResult.correct && (
                            <div className="mt-3">
                              <p className="mb-0">The correct answer was:</p>
                              <strong className="fs-5">{lastResult.correctAnswer}. {currentQuestion[`option${lastResult.correctAnswer}`]}</strong>
                            </div>
                          )}
                        </div>
                        <button 
                          className="btn btn-primary btn-lg px-5 py-3" 
                          onClick={nextQuestion}
                        >
                          {currentQuestionIndex < quiz.questions.length - 1 ? '➡️ Next Question' : '🏁 Finish Quiz'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Profile Component - Full Width
const Profile = ({ user }) => {
  const [myQuizzes, setMyQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMyQuizzes();
  }, []);

  const loadMyQuizzes = async () => {
    try {
      const data = await quizService.getMyQuizzes();
      setMyQuizzes(data);
    } catch (err) {
      console.error('Failed to load my quizzes');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 min-vw-100" style={{background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'}}>
      <div className="container-fluid px-4 py-4">
        <div className="row">
          {/* Profile Card */}
          <div className="col-12 col-lg-4 mb-4">
            <div className="card shadow border-0 h-100">
              <div className="card-header text-white text-center py-4" style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'}}>
                <div className="rounded-circle bg-white d-inline-flex align-items-center justify-content-center mb-3" style={{width: '80px', height: '80px'}}>
                  <span className="fs-1">👤</span>
                </div>
                <h3 className="fw-bold mb-0">{user.username}</h3>
                <p className="mb-0 opacity-75">Quiz Master</p>
              </div>
              <div className="card-body text-center py-4">
                <div className="row">
                  <div className="col-12 mb-4">
                    <div className="bg-primary bg-opacity-10 rounded p-4">
                      <h2 className="text-primary fw-bold mb-0">{myQuizzes.length}</h2>
                      <p className="text-muted mb-0">Quizzes Created</p>
                    </div>
                  </div>
                </div>
                <div className="row g-2">
                  <div className="col-6">
                    <div className="bg-success bg-opacity-10 rounded p-3">
                      <h5 className="text-success mb-0">🎯</h5>
                      <small className="text-muted">Active</small>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="bg-info bg-opacity-10 rounded p-3">
                      <h5 className="text-info mb-0">⭐</h5>
                      <small className="text-muted">Creator</small>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* My Quizzes */}
          <div className="col-12 col-lg-8">
            <div className="card shadow border-0 h-100">
              <div className="card-header bg-primary bg-opacity-10 py-3">
                <h4 className="mb-0 text-primary">📚 My Quizzes</h4>
              </div>
              <div className="card-body">
                {loading ? (
                  <div className="text-center py-5">
                    <div className="spinner-border text-primary"></div>
                    <div className="mt-2">Loading your quizzes...</div>
                  </div>
                ) : myQuizzes.length === 0 ? (
                  <div className="text-center py-5">
                    <div className="fs-1 mb-3">📝</div>
                    <h5 className="text-muted">No Quizzes Yet</h5>
                    <p className="text-muted">Create your first quiz to get started!</p>
                  </div>
                ) : (
                  <div className="row g-3">
                    {myQuizzes.map(quiz => (
                      <div key={quiz.id} className="col-12 col-md-6 col-xl-4">
                        <div className="card border h-100">
                          <div className="card-body">
                            <h6 className="card-title fw-bold text-primary">{quiz.title}</h6>
                            <p className="card-text small text-muted">{quiz.description || 'No description'}</p>
                            <div className="d-flex justify-content-between align-items-center">
                              <small className="text-muted">
                                <strong>{quiz.questions?.length || 0}</strong> questions
                              </small>
                              <span className="badge bg-success">Active</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
// Leaderboard Component - Full Width
const Leaderboard = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLeaderboard();
  }, []);

  const loadLeaderboard = async () => {
    try {
      const data = await leaderboardService.getLeaderboard();
      setLeaderboard(data);
    } catch (err) {
      console.error('Failed to load leaderboard');
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank) => {
    switch(rank) {
      case 1: return '🥇';
      case 2: return '🥈';
      case 3: return '🥉';
      default: return '🏅';
    }
  };

  const getRankClass = (rank) => {
    switch(rank) {
      case 1: return 'border-warning bg-warning bg-opacity-10';
      case 2: return 'border-secondary bg-secondary bg-opacity-10';
      case 3: return 'border-info bg-info bg-opacity-10';
      default: return 'border-light';
    }
  };

  if (loading) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center" style={{background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'}}>
        <div className="text-center">
          <div className="spinner-border text-primary" style={{width: '4rem', height: '4rem'}}>
            <span className="visually-hidden">Loading leaderboard...</span>
          </div>
          <div className="mt-3 fs-5">Loading leaderboard...</div>
        </div>
      </div>
    );
  }

 return (
  <div className="min-vh-100 min-vw-100" style={{background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'}}>
    <div className="container-fluid px-4 py-4">
      <div className="text-center mb-5">
        <h1 className="display-4 fw-bold text-primary">🏆 Leaderboard</h1>
        <p className="lead text-muted">See how you rank against other quiz masters</p>
      </div>

      {/* Top 3 Podium */}
      {leaderboard.length >= 3 && (
        <div className="row justify-content-center mb-5">
          <div className="col-12 col-lg-8">
            <div className="row align-items-end justify-content-center g-3">
              {/* 2nd Place */}
              <div className="col-4 text-center">
                <div className="card border-secondary bg-secondary bg-opacity-10">
                  <div className="card-body py-4">
                    <div className="fs-1 mb-2">🥈</div>
                    <h5 className="fw-bold">{leaderboard[1].username}</h5>
                    <p className="text-muted mb-1">{leaderboard[1].correctAnswers} correct</p>
                  </div>
                </div>
              </div>

              {/* 1st Place */}
              <div className="col-4 text-center">
                <div className="card border-warning bg-warning bg-opacity-10" style={{transform: 'scale(1.1)'}}>
                  <div className="card-body py-5">
                    <div className="fs-1 mb-2">🥇</div>
                    <h4 className="fw-bold">{leaderboard[0].username}</h4>
                    <p className="text-muted mb-1">{leaderboard[0].correctAnswers} correct</p>
                  </div>
                </div>
              </div>

              {/* 3rd Place */}
              <div className="col-4 text-center">
                <div className="card border-info bg-info bg-opacity-10">
                  <div className="card-body py-4">
                    <div className="fs-1 mb-2">🥉</div>
                    <h5 className="fw-bold">{leaderboard[2].username}</h5>
                    <p className="text-muted mb-1">{leaderboard[2].correctAnswers} correct</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Full Leaderboard Table */}
      <div className="row justify-content-center">
        <div className="col-12">
          <div className="card shadow border-0">
            <div className="card-header text-white py-3" style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'}}>
              <h4 className="mb-0 text-center">📊 Complete Rankings</h4>
            </div>
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-hover mb-0">
                  <thead className="table-dark">
                    <tr>
                      <th width="20%" className="text-center">Rank</th>
                      <th width="50%">Player</th>
                      <th width="30%" className="text-center">Correct Answers</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaderboard.map(user => (
                      <tr key={user.username} className={user.rank <= 3 ? getRankClass(user.rank) : ''}>
                        <td className="text-center py-3">
                          <span className="fs-4">{getRankIcon(user.rank)}</span>
                          <div className="small text-muted">#{user.rank}</div>
                        </td>
                        <td className="py-3">
                          <div className="d-flex align-items-center">
                            <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-3" style={{width: '40px', height: '40px'}}>
                              {user.username.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <h6 className="mb-0 fw-bold">{user.username}</h6>
                              {user.rank <= 3 && <small className="text-muted">Top Performer</small>}
                            </div>
                          </div>
                        </td>
                        <td className="text-center py-3">
                          <span className="badge bg-success fs-6">{user.correctAnswers || 0}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {leaderboard.length === 0 && (
                  <div className="text-center text-muted p-5">
                    <div className="fs-1 mb-3">🎯</div>
                    <h5>No Rankings Yet</h5>
                    <p>Be the first to answer some quiz questions and climb the leaderboard!</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);
};
// Main App Component
const App = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showRegister, setShowRegister] = useState(false);
  const [activeTab, setActiveTab] = useState('quizzes');
  const [activeQuiz, setActiveQuiz] = useState(null);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const userData = await authService.getCurrentUser();
      if (userData.userId) {
        setUser(userData);
      }
    } catch (err) {
      console.log('Not authenticated');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleRegister = (userData) => {
    setUser(userData);
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
      setUser(null);
      setActiveTab('quizzes');
      setActiveQuiz(null);
    } catch (err) {
      console.error('Logout failed');
    }
  };

  const handleFinishQuiz = () => {
    setActiveQuiz(null);
    setActiveTab('quizzes');
  };

  if (loading) {
    return (
      <div className="min-vh-100 d-flex justify-content-center align-items-center" style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'}}>
        <div className="text-center text-white">
          <div className="spinner-border" style={{width: '4rem', height: '4rem'}}>
            <span className="visually-hidden">Loading...</span>
          </div>
          <div className="mt-3 fs-4">Loading Quiz Master...</div>
        </div>
      </div>
    );
  }

  if (!user) {
    return showRegister ? (
      <Register 
        onRegister={handleRegister}
        switchToLogin={() => setShowRegister(false)}
      />
    ) : (
      <Login 
        onLogin={handleLogin}
        switchToRegister={() => setShowRegister(true)}
      />
    );
  }

  if (activeQuiz) {
    return (
      <div>
        <Navigation user={user} activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout} />
        <QuizTaking quiz={activeQuiz} onFinish={handleFinishQuiz} />
      </div>
    );
  }

  return (
    <div>
      <Navigation user={user} activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout} />
      
      {activeTab === 'quizzes' && <QuizList setActiveQuiz={setActiveQuiz} />}
      {activeTab === 'create' && <CreateQuiz />}
      {activeTab === 'profile' && <Profile user={user} />}
      {activeTab === 'leaderboard' && <Leaderboard />}
    </div>
  );
};

export default App;