import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }
  return context;
};
const USERS = [
  {
    id: 1,
    email: 'admin@vasscommercev2.com',
    password: 'admin123',
    name: 'Administrador',
    role: 'admin'
  },
  {
    id: 2,
    email: 'cliente@email.com',
    password: '123456',
    name: 'Cliente Teste',
    role: 'customer'
  }
];
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
  }, [user]);
  const login = (email, password) => {
    const foundUser = USERS.find(
      u => u.email === email && u.password === password
    );
    if (foundUser) {
      const { password, ...userWithoutPassword } = foundUser;
      setUser(userWithoutPassword);
      return { success: true, user: userWithoutPassword };
    }
    return { success: false, error: 'Email ou senha incorretos' };
  };
  const register = (email, password, name) => {
    const existingUser = USERS.find(u => u.email === email);
    if (existingUser) {
      return { success: false, error: 'Email já cadastrado' };
    }
    const newUser = {
      id: USERS.length + 1,
      email,
      name,
      role: 'customer'
    };
    USERS.push({ ...newUser, password });
    setUser(newUser);
    return { success: true, user: newUser };
  };
  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('adminAuth');
  };
  const isAdmin = () => {
    return user?.role === 'admin';
  };
  const isAuthenticated = () => {
    return user !== null;
  };
  const value = {
    user,
    login,
    register,
    logout,
    isAdmin,
    isAuthenticated
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};