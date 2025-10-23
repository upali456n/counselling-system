import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { GraduationCap } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('student');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [lampOn, setLampOn] = useState(false);
  const [isPulling, setIsPulling] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const { signIn, signUp } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (isSignUp) {
        await signUp(email, password, name, role);
        setSuccess('Account created successfully! You can now sign in.');
        setIsSignUp(false);
        setEmail('');
        setPassword('');
        setName('');
        setRole('student');
      } else {
        await signIn(email, password);
      }
    } catch (err: any) {
      setError(isSignUp ? (err.message || 'Failed to create account') : 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handlePullChain = () => {
    setIsPulling(true);
    setTimeout(() => {
      setLampOn(!lampOn);
      setIsPulling(false);
    }, 300);
  };

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 transition-colors duration-700 ${lampOn ? 'bg-gradient-to-br from-amber-50 to-orange-50' : 'bg-gradient-to-br from-gray-800 to-gray-900'}`}>
      <div className="absolute inset-0 flex items-start justify-center pt-8">
        <div className="flex flex-col items-center">
          <div
            className={`w-32 h-32 rounded-full transition-all duration-700 ${lampOn ? 'bg-gradient-to-b from-yellow-300 to-amber-400 shadow-2xl shadow-yellow-400/50' : 'bg-gradient-to-b from-gray-700 to-gray-800'} relative`}
            style={{
              boxShadow: lampOn ? '0 0 80px 40px rgba(251, 191, 36, 0.3), 0 0 120px 60px rgba(251, 191, 36, 0.2)' : 'none'
            }}
          >
            <div className={`absolute inset-0 rounded-full ${lampOn ? 'bg-yellow-200 animate-pulse' : 'bg-gray-600'} opacity-50`}></div>
            <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-20 h-6 bg-gray-800 rounded-b-lg"></div>
          </div>

          <div
            onClick={handlePullChain}
            className={`cursor-pointer transition-transform duration-300 ${isPulling ? 'translate-y-4' : ''} mt-2`}
          >
            <div className="w-0.5 h-16 bg-gray-600"></div>
            <div className="w-4 h-6 bg-gray-700 rounded-full mx-auto -mt-1 hover:bg-gray-600 transition-colors"></div>
          </div>
        </div>
      </div>

      <div className={`transition-all duration-700 ${lampOn ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8 pointer-events-none'} bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 mt-32`}>
        <div className="flex flex-col items-center mb-8">
          <div className="bg-blue-600 p-4 rounded-full mb-4">
            <GraduationCap className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">NBKR Institute</h1>
          <p className="text-gray-600 mt-2">Student Counseling System</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {isSignUp && (
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                Full Name
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                placeholder="Enter your full name"
              />
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              placeholder="your.email@nbkr.edu.in"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              placeholder="Enter your password"
            />
          </div>

          {isSignUp && (
            <div>
              <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-2">
                Role
              </label>
              <select
                id="role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              >
                <option value="student">Student</option>
                <option value="counsellor">Counsellor</option>
                <option value="incharge">Incharge</option>
                <option value="hod">HOD</option>
                <option value="director">Director</option>
                <option value="principal">Principal</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (isSignUp ? 'Creating Account...' : 'Signing in...') : (isSignUp ? 'Create Account' : 'Sign In')}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError('');
              setSuccess('');
            }}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            {isSignUp ? 'Already have an account? Sign In' : 'Need an account? Sign Up'}
          </button>
        </div>

        <div className="mt-4 text-center text-sm text-gray-600">
          <p>Secure access for authorized personnel only</p>
        </div>
      </div>
    </div>
  );
}
