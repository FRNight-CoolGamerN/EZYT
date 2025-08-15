import React, { useState, useEffect } from 'react';
import { Mail, Key, User, ArrowRight, CheckCheck, Loader, ArrowLeft } from 'lucide-react';

// Main App component to handle routing and state
export default function App() {
  const [currentPage, setCurrentPage] = useState('login');
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Check if a user is already logged in on component mount
  useEffect(() => {
    const userEmail = localStorage.getItem('ezyt-user');
    if (userEmail) {
      setIsLoggedIn(true);
      setCurrentPage('dashboard');
    }
  }, []);

  const handleLoginSuccess = () => {
    setIsLoggedIn(true);
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('ezyt-user');
    setIsLoggedIn(false);
    setCurrentPage('login');
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'login':
        return <LoginPage onLoginSuccess={handleLoginSuccess} setCurrentPage={setCurrentPage} />;
      case 'signup':
        return <SignupPage setCurrentPage={setCurrentPage} />;
      case 'dashboard':
        return <DashboardPage onLogout={handleLogout} />;
      default:
        return <LoginPage onLoginSuccess={handleLoginSuccess} setCurrentPage={setCurrentPage} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 to-indigo-700 text-white font-sans flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-gray-800 bg-opacity-70 backdrop-filter backdrop-blur-lg rounded-2xl shadow-2xl p-8 transform transition-all duration-300 hover:scale-105 border border-indigo-500">
        <header className="text-center mb-8">
          <h1 className="text-5xl font-extrabold tracking-tight text-white drop-shadow-lg">
            EZYT
          </h1>
          <p className="text-sm font-light text-indigo-200 mt-2">
            Your seamless digital hub.
          </p>
        </header>
        {renderPage()}
      </div>
    </div>
  );
}

// Login Page Component
function LoginPage({ onLoginSuccess, setCurrentPage }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  
  // Use a mock user for demonstration
  const MOCK_USER = { email: 'test@example.com', password: 'password123' };

  useEffect(() => {
    const savedEmail = localStorage.getItem('ezyt-remember-email');
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    if (email === MOCK_USER.email && password === MOCK_USER.password) {
      setError('');
      if (rememberMe) {
        // NOTE: Saving password in localStorage is highly insecure and should never be done in a real app.
        // This is for demonstration purposes only.
        localStorage.setItem('ezyt-remember-email', email);
      } else {
        localStorage.removeItem('ezyt-remember-email');
      }
      localStorage.setItem('ezyt-user', email);
      onLoginSuccess();
    } else {
      setError('Invalid email or password.');
    }
  };

  return (
    <form className="space-y-6" onSubmit={handleLogin}>
      <h2 className="text-3xl font-semibold text-center text-white mb-6">Log In</h2>
      {error && (
        <div className="bg-red-500 bg-opacity-30 border border-red-500 text-red-100 px-4 py-3 rounded-xl relative text-sm">
          {error}
        </div>
      )}
      <div className="relative">
        <Mail className="absolute top-1/2 left-3 -translate-y-1/2 text-indigo-400" size={20} />
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full pl-10 pr-4 py-3 bg-gray-700 bg-opacity-70 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-300 placeholder-gray-400"
        />
      </div>
      <div className="relative">
        <Key className="absolute top-1/2 left-3 -translate-y-1/2 text-indigo-400" size={20} />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full pl-10 pr-4 py-3 bg-gray-700 bg-opacity-70 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-300 placeholder-gray-400"
        />
      </div>
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center">
          <input
            id="remember-me"
            name="remember-me"
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="h-4 w-4 text-indigo-500 focus:ring-indigo-400 border-gray-300 rounded"
          />
          <label htmlFor="remember-me" className="ml-2 block text-gray-300">
            Remember me
          </label>
        </div>
        <button type="button" onClick={() => setCurrentPage('signup')} className="text-indigo-400 hover:text-indigo-300 transition-colors duration-300">
          Create an account
        </button>
      </div>
      <button
        type="submit"
        className="w-full flex items-center justify-center space-x-2 px-6 py-3 rounded-full bg-indigo-600 font-semibold text-lg hover:bg-indigo-500 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-gray-800"
      >
        <span className="text-shadow">Log In</span>
        <ArrowRight size={20} />
      </button>
    </form>
  );
}

// Sign-up Page Component
function SignupPage({ setCurrentPage }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [sentCode, setSentCode] = useState('');
  const [codeExpiration, setCodeExpiration] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showCodeMessage, setShowCodeMessage] = useState(false);

  // Function to generate a random 6-character code
  const generateRandomCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  const handleSendCode = (e) => {
    e.preventDefault();
    if (!email || !password || !confirmPassword) {
      setError('Please fill in all fields.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    setError('');
    const newCode = generateRandomCode();
    setSentCode(newCode);
    setCodeExpiration(Date.now() + 5 * 60 * 1000); // 5 minutes from now

    // Simulating sending the email by logging the code and showing it to the user.
    // In a real application, you would make an API call here.
    setTimeout(() => {
      setIsLoading(false);
      setIsVerifying(true);
      setShowCodeMessage(true);
    }, 1500); // Simulate network delay
  };

  const handleVerifyCode = (e) => {
    e.preventDefault();
    setError('');

    if (Date.now() > codeExpiration) {
      setError('Verification code has expired. Please try again.');
      setIsVerifying(false);
      setSentCode('');
      setVerificationCode('');
      return;
    }

    if (verificationCode === sentCode) {
      // If code is correct, redirect.
      // In a real app, you would register the user in your database here.
      alert('Verification successful! Account created.'); // Using alert for a simple message, should be a modal in a real app.
      setCurrentPage('login');
    } else {
      setError('Incorrect verification code.');
    }
  };

  return (
    <form className="space-y-6" onSubmit={isVerifying ? handleVerifyCode : handleSendCode}>
      <h2 className="text-3xl font-semibold text-center text-white mb-6">Sign Up</h2>
      {error && (
        <div className="bg-red-500 bg-opacity-30 border border-red-500 text-red-100 px-4 py-3 rounded-xl relative text-sm">
          {error}
        </div>
      )}
      <div className="relative">
        <User className="absolute top-1/2 left-3 -translate-y-1/2 text-indigo-400" size={20} />
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full pl-10 pr-4 py-3 bg-gray-700 bg-opacity-70 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-300 placeholder-gray-400"
          disabled={isVerifying || isLoading}
        />
      </div>
      <div className="relative">
        <Key className="absolute top-1/2 left-3 -translate-y-1/2 text-indigo-400" size={20} />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full pl-10 pr-4 py-3 bg-gray-700 bg-opacity-70 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-300 placeholder-gray-400"
          disabled={isVerifying || isLoading}
        />
      </div>
      <div className="relative">
        <Key className="absolute top-1/2 left-3 -translate-y-1/2 text-indigo-400" size={20} />
        <input
          type="password"
          placeholder="Confirm Password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="w-full pl-10 pr-4 py-3 bg-gray-700 bg-opacity-70 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-300 placeholder-gray-400"
          disabled={isVerifying || isLoading}
        />
      </div>
      {isVerifying && (
        <>
          <p className="text-center text-sm text-gray-300">
            A verification code has been sent to your email.
            <br />
            {showCodeMessage && (
                <span className="font-semibold text-indigo-400">Your code is: {sentCode}</span>
            )}
          </p>
          <div className="relative">
            <CheckCheck className="absolute top-1/2 left-3 -translate-y-1/2 text-indigo-400" size={20} />
            <input
              type="text"
              placeholder="Verification Code"
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-700 bg-opacity-70 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-300 placeholder-gray-400 tracking-wider text-center font-mono text-lg"
              maxLength="6"
            />
          </div>
        </>
      )}
      <div className="flex items-center justify-between text-sm">
        <button type="button" onClick={() => setCurrentPage('login')} className="flex items-center space-x-1 text-indigo-400 hover:text-indigo-300 transition-colors duration-300">
          <ArrowLeft size={16} />
          <span>Back to Log In</span>
        </button>
      </div>
      <button
        type="submit"
        className="w-full flex items-center justify-center space-x-2 px-6 py-3 rounded-full bg-indigo-600 font-semibold text-lg hover:bg-indigo-500 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-gray-800"
        disabled={isLoading}
      >
        {isLoading ? (
          <Loader className="animate-spin" size={24} />
        ) : isVerifying ? (
          <>
            <span className="text-shadow">Verify Code</span>
            <CheckCheck size={20} />
          </>
        ) : (
          <>
            <span className="text-shadow">Sign Up</span>
            <ArrowRight size={20} />
          </>
        )}
      </button>
    </form>
  );
}

// Dashboard/Post-Login Page Component
function DashboardPage({ onLogout }) {
  useEffect(() => {
    // Redirect to the specified URL after a short delay
    const redirectTimeout = setTimeout(() => {
      window.location.href = 'https://ezconverter.xyz';
    }, 2000); // Redirect after 2 seconds

    return () => clearTimeout(redirectTimeout);
  }, []);

  return (
    <div className="text-center space-y-6">
      <div className="flex justify-center items-center">
        <CheckCheck className="text-green-400 animate-pulse" size={64} />
      </div>
      <h2 className="text-4xl font-bold text-white">Welcome, EZYT User!</h2>
      <p className="text-lg text-gray-300">
        You are successfully logged in. You will be redirected shortly to the main site.
      </p>
      <button
        onClick={onLogout}
        className="mt-6 px-6 py-3 rounded-full bg-red-600 font-semibold text-lg hover:bg-red-500 transition-all duration-300 transform hover:scale-105 shadow-lg"
      >
        Logout
      </button>
    </div>
  );
}
