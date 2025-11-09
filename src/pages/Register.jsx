// src/pages/Register.js
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

// Константы для демо-данных
const EXISTING_USERNAMES = ['admin', 'user123', 'testuser'];
const DEMO_VERIFICATION_CODE = '123456';

const Register = () => {
  const navigate = useNavigate();
  
  // Состояния
  const [formData, setFormData] = useState({
    name: '',
    surname: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    code: ''
  });
  
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [passwordStrength, setPasswordStrength] = useState('');
  const [resendTimer, setResendTimer] = useState(0);

  // Таймер для повторной отправки кода
  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  // Улучшенная проверка сложности пароля
  const checkPasswordStrength = useCallback((password) => {
    if (!password) return '';
    
    let score = 0;
    
    // Длина пароля
    if (password.length >= 8) score += 1;
    if (password.length >= 12) score += 1;
    
    // Наличие разных типов символов
    if (/[a-z]/.test(password)) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    
    // Определение уровня сложности
    if (score <= 2) return 'weak';
    if (score <= 4) return 'medium';
    return 'strong';
  }, []);

  // Мемоизированные обработчики
  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    
    // Ограничение длины для полей
    let processedValue = value;
    if (name === 'username' && value.length > 32) {
      processedValue = value.slice(0, 32);
    } else if ((name === 'password' || name === 'confirmPassword') && value.length > 256) {
      processedValue = value.slice(0, 256);
    } else if (name === 'code' && value.length > 6) {
      processedValue = value.slice(0, 6);
    } else if ((name === 'name' || name === 'surname') && value.length > 50) {
      processedValue = value.slice(0, 50);
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: processedValue
    }));
    
    // Проверка сложности пароля
    if (name === 'password') {
      setPasswordStrength(checkPasswordStrength(processedValue));
    }
    
    // Очистка ошибки при изменении поля
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  }, [errors, checkPasswordStrength]);

  const validateForm = useCallback(() => {
    const newErrors = {};

    // Валидация имени
    if (!formData.name.trim()) {
      newErrors.name = 'Имя обязательно';
    } else if (formData.name.length < 2) {
      newErrors.name = 'Имя должно содержать минимум 2 символа';
    } else if (!/^[a-zA-Zа-яА-ЯёЁ\s\-]+$/.test(formData.name)) {
      newErrors.name = 'Имя может содержать только буквы, пробелы и дефисы';
    }

    // Валидация фамилии
    if (!formData.surname.trim()) {
      newErrors.surname = 'Фамилия обязательна';
    } else if (formData.surname.length < 2) {
      newErrors.surname = 'Фамилия должна содержать минимум 2 символа';
    } else if (!/^[a-zA-Zа-яА-ЯёЁ\s\-]+$/.test(formData.surname)) {
      newErrors.surname = 'Фамилия может содержать только буквы, пробелы и дефисы';
    }

    // Валидация username
    if (!formData.username.trim()) {
      newErrors.username = 'Имя пользователя обязательно';
    } else if (formData.username.length < 3) {
      newErrors.username = 'Имя пользователя должно содержать минимум 3 символа';
    } else if (formData.username.length > 32) {
      newErrors.username = 'Имя пользователя не должно превышать 32 символа';
    } else if (EXISTING_USERNAMES.includes(formData.username)) {
      newErrors.username = 'Это имя пользователя уже занято';
    } else if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
      newErrors.username = 'Имя пользователя может содержать только буквы, цифры и нижнее подчеркивание';
    }

    // Валидация email
    if (!formData.email.trim()) {
      newErrors.email = 'Email обязателен';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Некорректный формат email';
    }

    // Валидация пароля
    if (!formData.password) {
      newErrors.password = 'Пароль обязателен';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Пароль должен содержать минимум 6 символов';
    } else if (formData.password.length > 256) {
      newErrors.password = 'Пароль не должен превышать 256 символов';
    } else if (passwordStrength === 'weak') {
      newErrors.password = 'Пароль слишком слабый. Рекомендуем использовать заглавные и строчные буквы, цифры и специальные символы';
    }

    // Подтверждение пароля
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Пароли не совпадают';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData, passwordStrength]);

  const handleRegister = useCallback(async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsLoading(true);
    
    // Имитация API запроса регистрации
    setTimeout(() => {
      setIsLoading(false);
      setStep(2);
      setMessage(`Код подтверждения отправлен на ${formData.email}`);
      setResendTimer(60);
      
      setTimeout(() => setMessage(''), 5000);
    }, 1500);
  }, [validateForm, formData.email]);

  const handleCodeVerification = useCallback((e) => {
    e.preventDefault();
    
    if (!formData.code.trim()) {
      setErrors({ code: 'Введите код подтверждения' });
      return;
    }

    if (formData.code.length !== 6) {
      setErrors({ code: 'Код должен содержать 6 цифр' });
      return;
    }

    if (formData.code !== DEMO_VERIFICATION_CODE) {
      setErrors({ code: 'Неверный код подтверждения' });
      return;
    }

    // Успешная регистрация
    setIsLoading(true);
    setTimeout(() => {
      navigate('/auth/chatbot');
    }, 1000);
  }, [formData.code, navigate]);

  const togglePasswordVisibility = useCallback(() => {
    setShowPassword(prev => !prev);
  }, []);

  const handleResendCode = useCallback(() => {
    if (resendTimer > 0) return;
    
    setMessage(`Код подтверждения повторно отправлен на ${formData.email}`);
    setResendTimer(60);
    setTimeout(() => setMessage(''), 5000);
  }, [formData.email, resendTimer]);

  const handleBackToRegister = useCallback(() => {
    setStep(1);
    setErrors({});
  }, []);

  // Упрощенный индикатор сложности пароля
  const PasswordStrengthIndicator = useMemo(() => {
    if (!formData.password) return null;
    
    const strengthConfig = {
      weak: {
        color: 'bg-red-500',
        text: 'Слабый',
        description: 'Добавьте заглавные буквы, цифры и специальные символы'
      },
      medium: {
        color: 'bg-yellow-500',
        text: 'Средний',
        description: 'Можно улучшить'
      },
      strong: {
        color: 'bg-green-500',
        text: 'Сильный',
        description: 'Отличный пароль!'
      }
    };
    
    const config = strengthConfig[passwordStrength];

    return (
      <div className="mt-3 p-3 bg-white/20 rounded-lg">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-white">Сложность пароля:</span>
          <span className={`text-sm font-bold ${
            passwordStrength === 'weak' ? 'text-red-400' :
            passwordStrength === 'medium' ? 'text-yellow-400' : 'text-green-400'
          }`}>
            {config.text}
          </span>
        </div>
        <div className="w-full bg-gray-400/30 rounded-full h-2 mb-2">
          <div 
            className={`h-2 rounded-full transition-all duration-300 ${config.color}`}
            style={{ 
              width: passwordStrength === 'weak' ? '33%' : 
                     passwordStrength === 'medium' ? '66%' : '100%' 
            }}
          />
        </div>
        <p className="text-xs text-blue-200 mb-1">{config.description}</p>
        <p className="text-xs font-medium text-white">
          Длина: {formData.password.length}/256 символов
        </p>
      </div>
    );
  }, [formData.password, passwordStrength]);

  // Компонент индикатора длины поля
  const FieldLengthIndicator = useCallback(({ currentLength, maxLength }) => {
    if (!currentLength) return null;
    
    const percentage = (currentLength / maxLength) * 100;
    const isNearLimit = percentage > 80;
    
    return (
      <div className="mt-2">
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs text-blue-200 font-medium">Длина</span>
          <span className={`text-xs font-bold ${isNearLimit ? 'text-orange-300' : 'text-white'}`}>
            {currentLength}/{maxLength}
          </span>
        </div>
        <div className="w-full bg-gray-400/30 rounded-full h-1.5">
          <div 
            className={`h-1.5 rounded-full transition-all duration-300 ${
              isNearLimit ? 'bg-orange-400' : 'bg-blue-400'
            }`}
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
      </div>
    );
  }, []);

  // Мемоизированные компоненты иконок
  const PasswordVisibilityIcon = useMemo(() => 
    showPassword ? (
      <svg className="h-5 w-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
      </svg>
    ) : (
      <svg className="h-5 w-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
      </svg>
    ), [showPassword]);

  const LoadingSpinner = useMemo(() => (
    <div className="flex items-center justify-center">
      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
      Регистрация...
    </div>
  ), []);

  // Базовые стили для инпутов (как на странице входа)
  const inputBaseClasses = "relative block w-full px-4 py-3 border placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200";
  const inputErrorClasses = "border-red-500 focus:ring-red-500 focus:border-red-500";
  const inputNormalClasses = "border-gray-300";

  // Компонент поля ввода с ошибкой
  const InputField = useCallback(({ id, name, type, placeholder, value, onChange, error, maxLength, ...props }) => (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-white mb-2">
        {placeholder}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        required
        value={value}
        onChange={onChange}
        className={`${inputBaseClasses} ${error ? inputErrorClasses : inputNormalClasses}`}
        placeholder={`Введите ${placeholder.toLowerCase()}`}
        maxLength={maxLength}
        {...props}
      />
      {error && (
        <div className="mt-2 flex items-center">
          <svg className="h-4 w-4 text-red-500 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <p className="text-sm text-red-300 font-medium">{error}</p>
        </div>
      )}
    </div>
  ), []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 shadow-2xl">
        {step === 1 ? (
          // Шаг 1: Форма регистрации
          <>
            <div className="text-center">
              <div className="mx-auto h-12 w-12 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center mb-4">
                <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              </div>
              <h2 className="text-3xl font-bold text-white">
                Создать аккаунт
              </h2>
              <p className="mt-2 text-sm text-gray-300">
                Заполните форму для регистрации
              </p>
            </div>

            {message && (
              <div className="bg-green-500/20 border border-green-500/50 text-green-300 px-4 py-3 rounded-lg">
                {message}
              </div>
            )}

            <form className="mt-8 space-y-6" onSubmit={handleRegister}>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <InputField
                      id="name"
                      name="name"
                      type="text"
                      placeholder="Имя"
                      value={formData.name}
                      onChange={handleChange}
                      error={errors.name}
                      maxLength="50"
                    />
                    <FieldLengthIndicator currentLength={formData.name.length} maxLength={50} />
                  </div>
                  <div>
                    <InputField
                      id="surname"
                      name="surname"
                      type="text"
                      placeholder="Фамилия"
                      value={formData.surname}
                      onChange={handleChange}
                      error={errors.surname}
                      maxLength="50"
                    />
                    <FieldLengthIndicator currentLength={formData.surname.length} maxLength={50} />
                  </div>
                </div>

                <div>
                  <InputField
                    id="username"
                    name="username"
                    type="text"
                    placeholder="Имя пользователя"
                    value={formData.username}
                    onChange={handleChange}
                    error={errors.username}
                    maxLength="32"
                  />
                  <FieldLengthIndicator currentLength={formData.username.length} maxLength={32} />
                </div>

                <InputField
                  id="email"
                  name="email"
                  type="email"
                  placeholder="Email адрес"
                  value={formData.email}
                  onChange={handleChange}
                  error={errors.email}
                />

                <div className="relative">
                  <InputField
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Пароль"
                    value={formData.password}
                    onChange={handleChange}
                    error={errors.password}
                    maxLength="256"
                  />
                  <button
                    type="button"
                    className="absolute top-9 right-3 p-1 text-gray-600 hover:text-gray-800 transition duration-200"
                    onClick={togglePasswordVisibility}
                  >
                    {PasswordVisibilityIcon}
                  </button>
                  {PasswordStrengthIndicator}
                </div>

                <InputField
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  placeholder="Подтверждение пароля"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  error={errors.confirmPassword}
                  maxLength="256"
                />
              </div>

              <div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200 shadow-lg"
                >
                  {isLoading ? LoadingSpinner : 'Зарегистрироваться'}
                </button>
              </div>

              <div className="text-center">
                <Link 
                  to="/auth/login" 
                  className="text-blue-300 hover:text-blue-200 transition duration-200 font-medium"
                >
                  Уже есть аккаунт? Войдите
                </Link>
              </div>
            </form>
          </>
        ) : (
          // Шаг 2: Подтверждение email
          <>
            <div className="text-center">
              <div className="mx-auto h-12 w-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center mb-4">
                <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h2 className="text-3xl font-bold text-white">
                Подтверждение Email
              </h2>
              <p className="mt-2 text-sm text-gray-300">
                Введите 6-значный код, отправленный на
              </p>
              <p className="text-lg font-bold text-blue-300 mt-2">
                {formData.email}
              </p>
            </div>

            {message && (
              <div className="bg-green-500/20 border border-green-500/50 text-green-300 px-4 py-3 rounded-lg">
                {message}
              </div>
            )}

            <form className="mt-8 space-y-6" onSubmit={handleCodeVerification}>
              <div>
                <InputField
                  id="code"
                  name="code"
                  type="text"
                  placeholder="Введите 6-значный код"
                  value={formData.code}
                  onChange={handleChange}
                  error={errors.code}
                  maxLength="6"
                  pattern="[0-9]*"
                  inputMode="numeric"
                />
                <div className="mt-3 p-3 bg-blue-500/20 border border-blue-500/30 rounded-lg">
                  <p className="text-sm text-blue-300 text-center">
                    <span className="font-bold">Демо-код:</span> 123456
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <button
                  type="submit"
                  className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition duration-200 shadow-lg"
                >
                  Подтвердить и войти
                </button>

                <div className="text-center space-y-3">
                  <button
                    type="button"
                    onClick={handleResendCode}
                    disabled={resendTimer > 0}
                    className={`w-full text-center py-2 transition duration-200 font-medium ${
                      resendTimer > 0 
                        ? 'text-gray-500 cursor-not-allowed' 
                        : 'text-blue-300 hover:text-blue-200'
                    }`}
                  >
                    {resendTimer > 0 
                      ? `Повторная отправка через ${resendTimer}с` 
                      : 'Отправить код повторно'
                    }
                  </button>

                  <button
                    type="button"
                    onClick={handleBackToRegister}
                    className="w-full text-center py-2 text-gray-400 hover:text-gray-300 transition duration-200 font-medium"
                  >
                    ← Вернуться к регистрации
                  </button>
                </div>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default Register;