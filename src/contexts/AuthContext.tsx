import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axios from 'axios';

interface User {
  _id: string;
  username: string;
  email: string;
  role: string;
  bio?: string;
  profilePicture?: string;
  token: string;
}

interface UpdateProfileParams {
  username?: string;
  bio?: string;
  profilePicture?: string;
  currentPassword?: string;
  newPassword?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  updateProfile: (params: UpdateProfileParams) => Promise<void>;
  isAdmin: boolean;
  backendStatus?: 'checking' | 'online' | 'offline';
  useMockAuth: boolean;
  setUseMockAuth: (value: boolean) => void;
}

// Mock user data for offline development
const MOCK_USERS = [
  {
    _id: '1',
    username: 'demo',
    email: 'demo@example.com',
    password: 'password123',
    role: 'user',
    bio: 'Demo user for testing',
    profilePicture: '',
    token: 'mock-jwt-token-for-demo-user'
  },
  {
    _id: '2',
    username: 'admin',
    email: 'admin@blogit.com',
    password: 'Admin@123!',
    role: 'admin',
    bio: 'Site administrator',
    profilePicture: '',
    token: 'mock-jwt-token-for-admin-user'
  }
];

// Don't expose admin credentials in the UI
const VISIBLE_DEMO_CREDENTIALS = {
  email: 'demo@example.com',
  password: 'password123'
};

// Create context with default values to avoid undefined errors
const defaultContextValue: AuthContextType = {
  user: null,
  loading: false,
  error: null,
  login: async () => {},
  register: async () => {},
  logout: () => {},
  updateProfile: async () => {},
  isAdmin: false,
  backendStatus: 'checking',
  useMockAuth: false,
  setUseMockAuth: () => {}
};

const AuthContext = createContext<AuthContextType>(defaultContextValue);

interface AuthProviderProps {
  children: ReactNode;
}

// Create an auth-specific axios instance
const authApi = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api`,
  timeout: 15000, // Increase timeout to 15 seconds
  headers: {
    'Content-Type': 'application/json',
  }
});

// Add response interceptor for error handling
authApi.interceptors.response.use(
  response => response,
  error => {
    console.error('Auth API Error:', error);
    
    let errorMessage = 'Authentication failed. Please try again.';
    
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      console.log('Error response:', error.response);
      
      if (error.response.status === 401) {
        errorMessage = 'Invalid email or password. Please try again.';
      } else if (error.response.status === 404) {
        errorMessage = 'Server endpoint not found. Please check your API configuration.';
      } else if (error.response.data?.message) {
        errorMessage = error.response.data.message;
      } else {
        errorMessage = `Server error: ${error.response.status}`;
      }
    } else if (error.request) {
      // The request was made but no response was received
      console.log('Error request:', error.request);
      errorMessage = 'No response from server. Please check if the backend is running.';
    } else {
      // Something happened in setting up the request that triggered an Error
      errorMessage = error.message || 'Error setting up request';
    }
    
    return Promise.reject(new Error(errorMessage));
  }
);

// Mock authentication functions
const mockLogin = async (email: string, password: string): Promise<User> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  const user = MOCK_USERS.find(u => u.email === email);
  
  if (!user || user.password !== password) {
    throw new Error('Invalid email or password');
  }
  
  // Return user without password
  const { password: _, ...userWithoutPassword } = user;
  return userWithoutPassword as User;
};

const mockRegister = async (username: string, email: string, password: string): Promise<User> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Check if user already exists
  if (MOCK_USERS.some(u => u.email === email || u.username === username)) {
    throw new Error('User with this email or username already exists');
  }
  
  // Create new user
  const newUser = {
    _id: String(MOCK_USERS.length + 1),
    username,
    email,
    password,
    role: 'user',
    bio: '',
    profilePicture: '',
    token: `mock-jwt-token-for-${username}`
  };
  
  // Add to mock users (in a real app, this would persist to a database)
  MOCK_USERS.push(newUser);
  
  // Return user without password
  const { password: _, ...userWithoutPassword } = newUser;
  return userWithoutPassword as User;
};

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [backendStatus, setBackendStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const [useMockAuth, setUseMockAuth] = useState(false);

  // Check if backend is running
  useEffect(() => {
    const checkBackendStatus = async () => {
      try {
        // Use the base API URL without any endpoint
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
        // Try to access the root API endpoint (without duplicating /api)
        await axios.get(`${apiUrl}/api`, { 
          timeout: 5000 
        });
        console.log('Backend is online');
        setBackendStatus('online');
        setUseMockAuth(false);
        setError(null); // Clear any previous errors
      } catch (err) {
        console.error('Backend connection error:', err);
        setBackendStatus('offline');
        setError('Cannot connect to the server. Using mock authentication for development.');
        setUseMockAuth(true);
        
        // Log more detailed error information for debugging
        if (axios.isAxiosError(err)) {
          if (err.code === 'ECONNREFUSED') {
            console.log('Connection refused: The server is not running');
          } else if (err.response) {
            console.log('Server responded with status:', err.response.status);
            console.log('Response data:', err.response.data);
          } else if (err.request) {
            console.log('No response received from server');
          }
        }
      }
    };
    
    checkBackendStatus();
    
    // Set up periodic check every 30 seconds
    const intervalId = setInterval(checkBackendStatus, 30000);
    
    // Clean up interval on component unmount
    return () => clearInterval(intervalId);
  }, []);

  // Check if user is logged in on initial load
  useEffect(() => {
    const loadUserFromStorage = () => {
      try {
        const storedUser = localStorage.getItem('blogitUser');
        if (storedUser) {
          try {
            const parsedUser = JSON.parse(storedUser);
            
            // Validate that we have a proper user object with token
            if (parsedUser && parsedUser._id && parsedUser.token) {
              console.log('User loaded from localStorage:', parsedUser.username);
              setUser(parsedUser);
              
              // Set up auth headers immediately
              const formattedToken = parsedUser.token.startsWith('Bearer ') 
                ? parsedUser.token 
                : `Bearer ${parsedUser.token}`;
              
              axios.defaults.headers.common['Authorization'] = formattedToken;
              authApi.defaults.headers.common['Authorization'] = formattedToken;
            } else {
              console.warn('Invalid user data in localStorage, clearing');
              localStorage.removeItem('blogitUser');
            }
          } catch (err) {
            console.error('Error parsing stored user data:', err);
            localStorage.removeItem('blogitUser');
          }
        }
      } catch (err) {
        console.error('Error accessing localStorage:', err);
      } finally {
        setLoading(false);
      }
    };
    
    loadUserFromStorage();
  }, []);

  // Add auth token to all requests if user is logged in
  useEffect(() => {
    if (user?.token) {
      // Ensure token is properly formatted with 'Bearer ' prefix
      const formattedToken = user.token.startsWith('Bearer ') 
        ? user.token 
        : `Bearer ${user.token}`;
      
      // Set for both axios default and authApi instance
      axios.defaults.headers.common['Authorization'] = formattedToken;
      authApi.defaults.headers.common['Authorization'] = formattedToken;
      
      console.log('Auth token set for API requests');
    } else {
      // Clear auth headers when no user is logged in
      delete axios.defaults.headers.common['Authorization'];
      delete authApi.defaults.headers.common['Authorization'];
    }
  }, [user]);

  const login = async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    
    try {
      if (useMockAuth) {
        // Use mock authentication
        const mockUser = await mockLogin(email, password);
        setUser(mockUser);
        localStorage.setItem('blogitUser', JSON.stringify(mockUser));
        setLoading(false);
        return;
      }
      
      // Use real authentication with backend
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      const response = await axios.post(`${apiUrl}/api/users/login`, {
        email,
        password
      });
      
      // Check if we have a valid response with user data and token
      if (response.data && response.data.token) {
        const userData: User = {
          _id: response.data._id,
          username: response.data.username,
          email: response.data.email,
          role: response.data.role,
          bio: response.data.bio,
          profilePicture: response.data.profilePicture,
          token: response.data.token
        };
        
        // Set user in state and localStorage
        setUser(userData);
        localStorage.setItem('blogitUser', JSON.stringify(userData));
        
        // Set up axios default headers for future requests
        axios.defaults.headers.common['Authorization'] = `Bearer ${userData.token}`;
        
        console.log('Login successful:', userData.username);
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (err) {
      console.error('Login error:', err);
      
      if (axios.isAxiosError(err)) {
        if (err.response) {
          // Server responded with an error
          setError(err.response.data.message || 'Authentication failed');
          console.log('Server error response:', err.response.data);
        } else if (err.request) {
          // No response received
          setError('No response from server. Please try again later.');
        } else {
          // Something else went wrong
          setError('An error occurred during login');
        }
      } else {
        setError('An unexpected error occurred');
      }
    } finally {
      setLoading(false);
    }
  };

  const register = async (username: string, email: string, password: string) => {
    setLoading(true);
    setError(null);
    
    try {
      if (useMockAuth) {
        // Use mock registration
        const mockUser = await mockRegister(username, email, password);
        setUser(mockUser);
        localStorage.setItem('blogitUser', JSON.stringify(mockUser));
        setLoading(false);
        return;
      }
      
      // Use real registration with backend
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      const response = await axios.post(`${apiUrl}/api/users/register`, {
        username,
        email,
        password
      });
      
      // Check if we have a valid response with user data and token
      if (response.data && response.data.token) {
        const userData: User = {
          _id: response.data._id,
          username: response.data.username,
          email: response.data.email,
          role: response.data.role,
          bio: response.data.bio || '',
          profilePicture: response.data.profilePicture || '',
          token: response.data.token
        };
        
        // Set user in state and localStorage
        setUser(userData);
        localStorage.setItem('blogitUser', JSON.stringify(userData));
        
        // Set up axios default headers for future requests
        axios.defaults.headers.common['Authorization'] = `Bearer ${userData.token}`;
        
        console.log('Registration successful:', userData.username);
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (err) {
      console.error('Registration error:', err);
      
      if (axios.isAxiosError(err)) {
        if (err.response) {
          // Server responded with an error
          setError(err.response.data.message || 'Registration failed');
          console.log('Server error response:', err.response.data);
        } else if (err.request) {
          // No response received
          setError('No response from server. Please try again later.');
        } else {
          // Something else went wrong
          setError('An error occurred during registration');
        }
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred');
      }
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    try {
      localStorage.removeItem('blogitUser');
    } catch (err) {
      console.error('Error removing user from localStorage:', err);
    }
  };

  const updateProfile = async (params: UpdateProfileParams) => {
    if (!user) return;
    
    setLoading(true);
    setError(null);
    try {
      let updatedUserData;
      
      if (useMockAuth) {
        // Mock profile update
        await new Promise(resolve => setTimeout(resolve, 500));
        updatedUserData = { ...user, ...params };
      } else {
        // Real profile update
        const response = await authApi.put('/users/profile', params);
        updatedUserData = { ...user, ...response.data };
      }
      
      setUser(updatedUserData);
      localStorage.setItem('blogitUser', JSON.stringify(updatedUserData));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Update failed. Please try again.';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        register,
        logout,
        updateProfile,
        isAdmin,
        backendStatus,
        useMockAuth,
        setUseMockAuth
      }}
    >
      {backendStatus === 'offline' && (
        <div className="fixed top-0 left-0 right-0 bg-red-500 text-white p-2 text-center z-50">
          Backend server is not responding. Using mock authentication for development.
          <button 
            className="ml-2 bg-white text-red-500 px-2 py-0.5 rounded text-xs"
            onClick={() => setUseMockAuth(prev => !prev)}
          >
            {useMockAuth ? 'Try Real Auth' : 'Use Mock Auth'}
          </button>
        </div>
      )}
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  return context;
}; 