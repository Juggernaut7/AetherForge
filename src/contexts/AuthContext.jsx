import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'react-toastify';

const AuthContext = createContext();

const MOCK_USERS = [
  {
    id: 'demo-user-1',
    name: 'Alex Designer',
    email: 'alex@aetherforge.com',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
  },
  {
    id: 'demo-user-2',
    name: 'Sarah Creative',
    email: 'sarah@aetherforge.com',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
  },
];

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check authentication status on mount
  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('aetherforge_auth_token');
      const user = localStorage.getItem('aetherforge_user');
      
      if (token && user) {
        setIsAuthenticated(true);
        setCurrentUser(JSON.parse(user));
      }
    };

    checkAuth();
    setIsLoading(false);
  }, []);

  const login = async (credentials) => {
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Mock authentication logic
      const { email, password } = credentials;
      
      // For demo purposes, accept any email/password combination
      if (email && password) {
        // Select a random mock user or create a new one
        const mockUser = MOCK_USERS[Math.floor(Math.random() * MOCK_USERS.length)] || {
          id: `user-${Date.now()}`,
          name: email.split('@')[0],
          email: email,
          avatar: `https://ui-avatars.com/api/?name=${email.split('@')[0]}&background=667eea&color=fff&size=150`,
        };

        const authToken = `mock-token-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        
        // Store in localStorage
        localStorage.setItem('aetherforge_auth_token', authToken);
        localStorage.setItem('aetherforge_user', JSON.stringify(mockUser));
        
        // Update state
        setIsAuthenticated(true);
        setCurrentUser(mockUser);
        
        toast.success(`Welcome back, ${mockUser.name}! ✨`, {
          position: "top-right",
          autoClose: 3000,
        });
        
        return { success: true, user: mockUser };
      } else {
        throw new Error('Invalid credentials');
      }
    } catch (error) {
      toast.error('Login failed. Please try again.', {
        position: "top-right",
        autoClose: 3000,
      });
      return { success: false, error: error.message };
    }
  };

  const register = async (userData) => {
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const { name, email, password } = userData;
      
      if (name && email && password) {
        const newUser = {
          id: `user-${Date.now()}`,
          name: name,
          email: email,
          avatar: `https://ui-avatars.com/api/?name=${name}&background=667eea&color=fff&size=150`,
        };

        const authToken = `mock-token-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        
        // Store in localStorage
        localStorage.setItem('aetherforge_auth_token', authToken);
        localStorage.setItem('aetherforge_user', JSON.stringify(newUser));
        
        // Update state
        setIsAuthenticated(true);
        setCurrentUser(newUser);
        
        toast.success(`Welcome to AetherForge, ${name}! 🎨`, {
          position: "top-right",
          autoClose: 3000,
        });
        
        return { success: true, user: newUser };
      } else {
        throw new Error('Please fill in all fields');
      }
    } catch (error) {
      toast.error('Registration failed. Please try again.', {
        position: "top-right",
        autoClose: 3000,
      });
      return { success: false, error: error.message };
    }
  };

  const logout = () => {
    // Clear localStorage
    localStorage.removeItem('aetherforge_auth_token');
    localStorage.removeItem('aetherforge_user');
    
    // Update state
    setIsAuthenticated(false);
    setCurrentUser(null);
    
    toast.info('You have been logged out. See you soon! 👋', {
      position: "top-right",
      autoClose: 3000,
    });
    
    return true;
  };

  const updateProfile = (updates) => {
    if (currentUser) {
      const updatedUser = { ...currentUser, ...updates };
      localStorage.setItem('aetherforge_user', JSON.stringify(updatedUser));
      setCurrentUser(updatedUser);
      
      toast.success('Profile updated successfully! ✨', {
        position: "top-right",
        autoClose: 3000,
      });
      
      return { success: true, user: updatedUser };
    }
    return { success: false, error: 'No user logged in' };
  };

  const value = {
    isAuthenticated,
    currentUser,
    isLoading,
    login,
    register,
    logout,
    updateProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}; 