import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Input, Select, FormGroup } from '../components/Form';
import { Button, Card, Alert } from '../components/UI';
import toast from 'react-hot-toast';
import { ROLE_NAMES, USER_ROLES } from '../utils/constants';

export function LoginPage() {
  const navigate = useNavigate();
  const { login, loading, error, setError } = useAuth();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.email) newErrors.email = 'Email is required';
    if (!formData.password) newErrors.password = 'Password is required';
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const result = await login(formData.email, formData.password);
    if (result.success) {
      toast.success('Login successful!');
      // Redirect based on user role
      const role = result.data?.role;
      const roleRoutes = {
        MANUFACTURER: '/manufacturer',
        DISTRIBUTOR: '/distributor',
        PHARMACY: '/pharmacist',
        PATIENT: '/buyer',
        REGULATOR: '/regulator',
      };
      const redirectPath = roleRoutes[role] || '/';
      navigate(redirectPath);
    } else {
      setErrors({ submit: result.error });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary via-secondary to-primary flex items-center justify-center p-4">
      <Card className="max-w-md w-full">
        <h1 className="text-2xl font-bold text-white mb-2">Login</h1>
        <p className="text-gray-400 mb-6">Access your Drug Supply Chain dashboard</p>

        {error && <Alert title="Error" message={error} variant="error" />}
        {errors.submit && <Alert title="Error" message={errors.submit} variant="error" />}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
            placeholder="you@example.com"
            required
          />

          <Input
            label="Password"
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            error={errors.password}
            placeholder="••••••••"
            required
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            loading={loading}
            disabled={loading}
          >
            Login
          </Button>
        </form>

        <p className="text-center text-gray-400 text-sm mt-6">
          Don't have an account?{' '}
          <Link to="/register" className="text-accent hover:text-accent/80 transition">
            Register here
          </Link>
        </p>

        <div className="mt-6 pt-6 border-t border-slate-700">
          <p className="text-xs text-gray-500 mb-3">Demo Credentials:</p>
          <p className="text-xs text-gray-400">Email: manufacturer@example.com</p>
          <p className="text-xs text-gray-400">Password: password123</p>
        </div>
      </Card>
    </div>
  );
}

export function RegisterPage() {
  const navigate = useNavigate();
  const { register, loading, error, setError } = useAuth();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    fullName: '',
    organizationName: '',
    password: '',
    confirmPassword: '',
    role: '',
  });
  const [errors, setErrors] = useState({});

  const roleOptions = Object.entries(USER_ROLES).map(([key, value]) => ({
    label: ROLE_NAMES[value],
    value: key, // Use the string key instead of numeric value
  }));

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.username) newErrors.username = 'Username is required';
    if (!formData.email) newErrors.email = 'Email is required';
    if (!formData.fullName) newErrors.fullName = 'Full name is required';
    if (!formData.organizationName) newErrors.organizationName = 'Organization is required';
    if (!formData.password) newErrors.password = 'Password is required';
    if (formData.password && formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    if (!formData.role) newErrors.role = 'Role is required';
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const result = await register({
      username: formData.username,
      email: formData.email,
      fullName: formData.fullName,
      organizationName: formData.organizationName,
      password: formData.password,
      role: formData.role, // Send the role name directly (e.g., "MANUFACTURER")
    });

    if (result.success) {
      toast.success('Registration successful!');
      // Redirect based on user role
      const role = formData.role;
      const roleRoutes = {
        MANUFACTURER: '/manufacturer',
        DISTRIBUTOR: '/distributor',
        PHARMACY: '/pharmacist',
        PATIENT: '/buyer',
        REGULATOR: '/regulator',
      };
      const redirectPath = roleRoutes[role] || '/';
      navigate(redirectPath);
    } else {
      setErrors({ submit: result.error });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary via-secondary to-primary flex items-center justify-center p-4">
      <Card className="max-w-md w-full">
        <h1 className="text-2xl font-bold text-white mb-2">Register</h1>
        <p className="text-gray-400 mb-6">Create your supply chain account</p>

        {error && <Alert title="Error" message={error} variant="error" />}
        {errors.submit && <Alert title="Error" message={errors.submit} variant="error" />}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Username"
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            error={errors.username}
            required
          />

          <Input
            label="Email"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
            required
          />

          <Input
            label="Full Name"
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            error={errors.fullName}
            required
          />

          <Input
            label="Organization"
            type="text"
            name="organizationName"
            value={formData.organizationName}
            onChange={handleChange}
            error={errors.organizationName}
            required
          />

          <Select
            label="Role"
            name="role"
            value={formData.role}
            onChange={handleChange}
            options={roleOptions}
            error={errors.role}
            required
          />

          <Input
            label="Password"
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            error={errors.password}
            required
          />

          <Input
            label="Confirm Password"
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
            required
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            loading={loading}
            disabled={loading}
          >
            Register
          </Button>
        </form>

        <p className="text-center text-gray-400 text-sm mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-accent hover:text-accent/80 transition">
            Login here
          </Link>
        </p>
      </Card>
    </div>
  );
}
