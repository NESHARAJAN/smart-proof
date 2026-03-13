/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  Users, 
  FileText, 
  Camera, 
  BarChart3, 
  BellRing,
  QrCode,
  ChevronRight,
  Plus,
  LogOut,
  User,
  Calendar,
  CheckCircle2,
  Clock,
  ArrowLeft,
  Upload,
  Image as ImageIcon,
  Video,
  Search
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

// --- Types ---
interface User {
  id: number;
  email: string;
  role: 'teacher' | 'student';
  name: string;
}

interface Classroom {
  id: number;
  name: string;
  teacher_id: number;
  join_code: string;
}

interface Assessment {
  id: number;
  classroom_id: number;
  title: string;
  description: string;
  proof_type: 'photo' | 'video';
  deadline: string;
}

interface Submission {
  id: number;
  assessment_id: number;
  student_id: number;
  file_path: string;
  status: string;
  submitted_at: string;
  student_name?: string;
}

// --- Helpers ---
const getAuthHeader = () => {
  const token = localStorage.getItem('sapms_token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};

// --- Components ---

const Navbar = ({ user, onLogout }: { user: User | null, onLogout: () => void }) => (
  <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
    <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
      <Link to="/" className="flex items-center gap-2 font-bold text-slate-900">
        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
          S
        </div>
        <span className="hidden sm:inline">SAPMS</span>
      </Link>
      
      {user ? (
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <User className="w-4 h-4" />
            <span className="hidden md:inline">{user.name}</span>
            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-bold uppercase">
              {user.role}
            </span>
          </div>
          <button 
            onClick={onLogout}
            className="p-2 text-slate-400 hover:text-red-600 transition-colors"
            title="Logout"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-4">
          <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-indigo-600">Login</Link>
          <Link to="/register" className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors">Register</Link>
        </div>
      )}
    </div>
  </nav>
);

const AuthPage = ({ type, onLogin }: { type: 'login' | 'register', onLogin: (data: { user: User, token: string }) => void }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'teacher' | 'student'>('student');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const endpoint = type === 'login' ? '/api/auth/login' : '/api/auth/register';
    const body = type === 'login' ? { email, password } : { email, password, role, name };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (res.ok) {
        onLogin(data);
        navigate('/');
      } else {
        setError(data.error || 'Authentication failed');
      }
    } catch (err) {
      setError('Connection error');
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-6 bg-slate-50">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white p-8 rounded-2xl border border-slate-200 shadow-xl shadow-slate-200/50"
      >
        <h2 className="text-2xl font-bold text-slate-900 mb-6">
          {type === 'login' ? 'Welcome Back' : 'Create Account'}
        </h2>
        
        {error && (
          <div className="mb-6 p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {type === 'register' && (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                <input 
                  type="text" required value={name} onChange={e => setName(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    type="button" onClick={() => setRole('student')}
                    className={`py-2 rounded-lg text-sm font-medium border transition-all ${role === 'student' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
                  >
                    Student
                  </button>
                  <button 
                    type="button" onClick={() => setRole('teacher')}
                    className={`py-2 rounded-lg text-sm font-medium border transition-all ${role === 'teacher' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
                  >
                    Teacher
                  </button>
                </div>
              </div>
            </>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
            <input 
              type="email" required value={email} onChange={e => setEmail(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <input 
              type="password" required value={password} onChange={e => setPassword(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
            />
          </div>
          <button 
            type="submit"
            className="w-full py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200 mt-4"
          >
            {type === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>
        
        <p className="mt-6 text-center text-sm text-slate-500">
          {type === 'login' ? "Don't have an account?" : "Already have an account?"}{' '}
          <Link to={type === 'login' ? '/register' : '/login'} className="text-indigo-600 font-semibold hover:underline">
            {type === 'login' ? 'Register' : 'Login'}
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

const TeacherDashboard = ({ user }: { user: User }) => {
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [newClassName, setNewClassName] = useState('');

  useEffect(() => {
    fetch(`/api/classrooms/teacher/${user.id}`, {
      headers: { ...getAuthHeader() }
    })
      .then(res => res.json())
      .then(setClassrooms);
  }, [user.id]);

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/classrooms', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        ...getAuthHeader()
      },
      body: JSON.stringify({ name: newClassName, teacher_id: user.id }),
    });
    if (res.ok) {
      const newClass = await res.json();
      setClassrooms([...classrooms, newClass]);
      setShowCreate(false);
      setNewClassName('');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Teacher Dashboard</h1>
          <p className="text-slate-500">Manage your classrooms and assessments</p>
        </div>
        <button 
          onClick={() => setShowCreate(true)}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors flex items-center gap-2 shadow-lg shadow-indigo-100"
        >
          <Plus className="w-4 h-4" /> New Classroom
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {classrooms.map(cls => (
          <Link 
            key={cls.id} 
            to={`/classroom/${cls.id}`}
            className="p-6 bg-white rounded-2xl border border-slate-200 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-500/5 transition-all group"
          >
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">{cls.name}</h3>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <QrCode className="w-4 h-4" />
              Code: <span className="font-mono font-bold text-slate-700">{cls.join_code}</span>
            </div>
            <div className="mt-4 flex items-center text-indigo-600 text-sm font-semibold">
              Manage Classroom <ChevronRight className="w-4 h-4 ml-1" />
            </div>
          </Link>
        ))}
      </div>

      <AnimatePresence>
        {showCreate && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-white p-8 rounded-2xl shadow-2xl"
            >
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Create Classroom</h2>
              <form onSubmit={handleCreateClass} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Classroom Name</label>
                  <input 
                    type="text" required value={newClassName} onChange={e => setNewClassName(e.target.value)}
                    placeholder="e.g. Computer Science 101"
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button 
                    type="button" onClick={() => setShowCreate(false)}
                    className="flex-1 py-2 bg-slate-100 text-slate-600 rounded-lg font-medium hover:bg-slate-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-100"
                  >
                    Create
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const StudentDashboard = ({ user }: { user: User }) => {
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [showJoin, setShowJoin] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`/api/classrooms/student/${user.id}`, {
      headers: { ...getAuthHeader() }
    })
      .then(res => res.json())
      .then(setClassrooms);
  }, [user.id]);

  const handleJoinClass = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/classrooms/join', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        ...getAuthHeader()
      },
      body: JSON.stringify({ join_code: joinCode, student_id: user.id }),
    });
    if (res.ok) {
      const cls = await res.json();
      setClassrooms([...classrooms, cls]);
      setShowJoin(false);
      setJoinCode('');
    } else {
      const data = await res.json();
      setError(data.error);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Student Dashboard</h1>
          <p className="text-slate-500">Access your classrooms and submit proof</p>
        </div>
        <button 
          onClick={() => setShowJoin(true)}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors flex items-center gap-2 shadow-lg shadow-indigo-100"
        >
          <Plus className="w-4 h-4" /> Join Classroom
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {classrooms.map(cls => (
          <Link 
            key={cls.id} 
            to={`/classroom/${cls.id}`}
            className="p-6 bg-white rounded-2xl border border-slate-200 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-500/5 transition-all group"
          >
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">{cls.name}</h3>
            <div className="mt-4 flex items-center text-indigo-600 text-sm font-semibold">
              Enter Classroom <ChevronRight className="w-4 h-4 ml-1" />
            </div>
          </Link>
        ))}
      </div>

      <AnimatePresence>
        {showJoin && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-white p-8 rounded-2xl shadow-2xl"
            >
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Join Classroom</h2>
              {error && <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg">{error}</div>}
              <form onSubmit={handleJoinClass} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Classroom Code</label>
                  <input 
                    type="text" required value={joinCode} onChange={e => setJoinCode(e.target.value)}
                    placeholder="Enter 6-digit code"
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none uppercase font-mono tracking-widest"
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button 
                    type="button" onClick={() => setShowJoin(false)}
                    className="flex-1 py-2 bg-slate-100 text-slate-600 rounded-lg font-medium hover:bg-slate-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-100"
                  >
                    Join
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const ClassroomPage = ({ user }: { user: User }) => {
  const { id } = useParams();
  const [classroom, setClassroom] = useState<Classroom | null>(null);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [showCreateAssessment, setShowCreateAssessment] = useState(false);
  const [showQR, setShowQR] = useState(false);
  
  // New Assessment State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [proofType, setProofType] = useState<'photo' | 'video'>('photo');
  const [deadline, setDeadline] = useState('');

  useEffect(() => {
    // Fetch classroom details
    fetch(`/api/classrooms/${id}`, {
      headers: { ...getAuthHeader() }
    })
      .then(res => res.json())
      .then(setClassroom);

    // Fetch assessments
    fetch(`/api/assessments/classroom/${id}`, {
      headers: { ...getAuthHeader() }
    })
      .then(res => res.json())
      .then(setAssessments);
  }, [id]);

  const handleCreateAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/assessments', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        ...getAuthHeader()
      },
      body: JSON.stringify({ classroom_id: id, title, description, proof_type: proofType, deadline }),
    });
    if (res.ok) {
      const newAss = await res.json();
      setAssessments([...assessments, newAss]);
      setShowCreateAssessment(false);
      setTitle('');
      setDescription('');
      setDeadline('');
    }
  };

  if (!classroom) return <div className="p-10 text-center">Loading classroom...</div>;

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <Link to="/" className="inline-flex items-center text-sm text-slate-500 hover:text-indigo-600 mb-4">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
          </Link>
          <h1 className="text-4xl font-bold text-slate-900">{classroom.name}</h1>
          <div className="flex items-center gap-4 mt-2">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <QrCode className="w-4 h-4" />
              Join Code: <span className="font-mono font-bold text-slate-700">{classroom.join_code}</span>
            </div>
            {user.role === 'teacher' && (
              <button 
                onClick={() => setShowQR(true)}
                className="text-sm font-semibold text-indigo-600 hover:underline"
              >
                Show QR Code
              </button>
            )}
          </div>
        </div>
        
        {user.role === 'teacher' && (
          <button 
            onClick={() => setShowCreateAssessment(true)}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors flex items-center gap-2 shadow-lg shadow-indigo-100"
          >
            <Plus className="w-4 h-4" /> Create Assessment
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6">
        <h2 className="text-xl font-bold text-slate-900">Assessments</h2>
        {assessments.length === 0 ? (
          <div className="p-12 bg-white border border-dashed border-slate-300 rounded-2xl text-center text-slate-400">
            No assessments created yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {assessments.map(ass => (
              <Link 
                key={ass.id} 
                to={`/assessment/${ass.id}`}
                className="p-6 bg-white rounded-2xl border border-slate-200 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-500/5 transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${ass.proof_type === 'photo' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'}`}>
                    {ass.proof_type === 'photo' ? <Camera className="w-5 h-5" /> : <Video className="w-5 h-5" />}
                  </div>
                  <div className="px-2 py-1 rounded bg-slate-100 text-[10px] font-bold uppercase text-slate-500">
                    {ass.proof_type}
                  </div>
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{ass.title}</h3>
                <p className="text-sm text-slate-500 line-clamp-2 mb-4">{ass.description}</p>
                <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                  <Calendar className="w-3.5 h-3.5" />
                  Due: {new Date(ass.deadline).toLocaleDateString()}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showQR && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white p-10 rounded-3xl shadow-2xl text-center"
            >
              <h2 className="text-2xl font-bold text-slate-900 mb-2">Classroom QR Code</h2>
              <p className="text-slate-500 mb-8">Students can scan this to join the classroom</p>
              <div className="bg-white p-4 rounded-2xl border border-slate-100 inline-block mb-8">
                <QRCodeSVG value={classroom.join_code} size={200} />
              </div>
              <div className="text-3xl font-mono font-black tracking-widest text-indigo-600 mb-8">
                {classroom.join_code}
              </div>
              <button 
                onClick={() => setShowQR(false)}
                className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors"
              >
                Close
              </button>
            </motion.div>
          </div>
        )}

        {showCreateAssessment && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-white p-8 rounded-2xl shadow-2xl"
            >
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Create Assessment</h2>
              <form onSubmit={handleCreateAssessment} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                  <input 
                    type="text" required value={title} onChange={e => setTitle(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                  <textarea 
                    required value={description} onChange={e => setDescription(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none h-24 resize-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Proof Type</label>
                    <select 
                      value={proofType} onChange={e => setProofType(e.target.value as any)}
                      className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                    >
                      <option value="photo">Photo</option>
                      <option value="video">Video</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Deadline</label>
                    <input 
                      type="date" required value={deadline} onChange={e => setDeadline(e.target.value)}
                      className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                </div>
                <div className="flex gap-3 pt-4">
                  <button 
                    type="button" onClick={() => setShowCreateAssessment(false)}
                    className="flex-1 py-2 bg-slate-100 text-slate-600 rounded-lg font-medium hover:bg-slate-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-100"
                  >
                    Create
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const AssessmentPage = ({ user }: { user: User }) => {
  const { id } = useParams();
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [mySubmission, setMySubmission] = useState<Submission | null>(null);

  useEffect(() => {
    // Fetch assessment details
    fetch(`/api/assessments/${id}`, {
      headers: { ...getAuthHeader() }
    })
      .then(res => res.json())
      .then(setAssessment);

    if (user.role === 'teacher') {
      fetch(`/api/submissions/assessment/${id}`, {
        headers: { ...getAuthHeader() }
      })
        .then(res => res.json())
        .then(setSubmissions);
    } else {
      fetch(`/api/submissions/student/${user.id}`, {
        headers: { ...getAuthHeader() }
      })
        .then(res => res.json())
        .then(data => {
          const sub = data.find((s: Submission) => s.assessment_id === Number(id));
          setMySubmission(sub);
        });
    }
  }, [id, user.id, user.role]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('proof', file);
    formData.append('assessment_id', id!);
    formData.append('student_id', user.id.toString());

    try {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { ...getAuthHeader() },
        body: formData,
      });
      if (res.ok) {
        const newSub = await res.json();
        setMySubmission(newSub);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <div className="mb-10">
        <button onClick={() => window.history.back()} className="inline-flex items-center text-sm text-slate-500 hover:text-indigo-600 mb-4">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back
        </button>
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Assessment Details</h1>
        <p className="text-slate-500">View requirements and manage submissions</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-2xl border border-slate-200">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">{assessment?.title || 'Task Overview'}</h2>
                <div className="text-xs text-slate-400 font-medium uppercase tracking-wider">Assessment #{id}</div>
              </div>
            </div>
            
            <p className="text-slate-600 leading-relaxed mb-8">
              {assessment?.description || 'Please ensure your submission meets all the specified criteria. Photographic or video proof must be clear and legible for evaluation.'}
            </p>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 rounded-xl">
                <div className="text-[10px] font-bold text-slate-400 uppercase mb-1">Proof Required</div>
                <div className="flex items-center gap-2 text-slate-700 font-semibold capitalize">
                  {assessment?.proof_type === 'video' ? <Video className="w-4 h-4 text-indigo-500" /> : <Camera className="w-4 h-4 text-indigo-500" />}
                  {assessment?.proof_type || 'Photo/Video'}
                </div>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl">
                <div className="text-[10px] font-bold text-slate-400 uppercase mb-1">Deadline</div>
                <div className="flex items-center gap-2 text-slate-700 font-semibold">
                  <Clock className="w-4 h-4 text-orange-500" /> 
                  {assessment?.deadline ? new Date(assessment.deadline).toLocaleDateString() : 'Upcoming'}
                </div>
              </div>
            </div>
          </div>

          {user.role === 'teacher' && (
            <div className="bg-white p-8 rounded-2xl border border-slate-200">
              <h2 className="text-xl font-bold text-slate-900 mb-6">Student Submissions</h2>
              <div className="space-y-4">
                {submissions.length === 0 ? (
                  <div className="text-center py-10 text-slate-400 italic">No submissions yet.</div>
                ) : (
                  submissions.map(sub => (
                    <div key={sub.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                          {sub.student_name?.[0]}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900">{sub.student_name}</div>
                          <div className="text-xs text-slate-400">{new Date(sub.submitted_at).toLocaleString()}</div>
                        </div>
                      </div>
                      <a 
                        href={sub.file_path} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-indigo-600 hover:bg-indigo-50 transition-colors"
                      >
                        View Proof
                      </a>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          {user.role === 'student' && (
            <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-xl shadow-slate-200/50">
              <h3 className="text-lg font-bold text-slate-900 mb-6">Your Submission</h3>
              
              {mySubmission ? (
                <div className="text-center">
                  <div className="w-16 h-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div className="font-bold text-green-600 mb-1">Submitted Successfully</div>
                  <div className="text-xs text-slate-400 mb-6">
                    On {new Date(mySubmission.submitted_at).toLocaleDateString()}
                  </div>
                  <a 
                    href={mySubmission.file_path} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="block w-full py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-colors"
                  >
                    View My Proof
                  </a>
                </div>
              ) : (
                <form onSubmit={handleUpload} className="space-y-4">
                  <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center hover:border-indigo-300 transition-colors cursor-pointer relative">
                    <input 
                      type="file" required onChange={e => setFile(e.target.files?.[0] || null)}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                    <div className="w-12 h-12 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Upload className="w-6 h-6" />
                    </div>
                    <div className="text-sm font-bold text-slate-700">
                      {file ? file.name : 'Select Proof File'}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1">
                      PDF, JPG, PNG or MP4
                    </div>
                  </div>
                  <button 
                    type="submit"
                    disabled={!file || uploading}
                    className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors disabled:opacity-50 shadow-lg shadow-indigo-100"
                  >
                    {uploading ? 'Uploading...' : 'Submit Proof'}
                  </button>
                </form>
              )}
            </div>
          )}

          <div className="bg-slate-900 text-white p-8 rounded-2xl">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <BellRing className="w-5 h-5 text-indigo-400" /> Guidelines
            </h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                Ensure lighting is adequate for photos.
              </li>
              <li className="flex gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                Videos should not exceed 50MB.
              </li>
              <li className="flex gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                Include your ID card in the frame if requested.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('sapms_user');
    return saved ? JSON.parse(saved) : null;
  });

  const handleLogin = (data: { user: User, token: string }) => {
    setUser(data.user);
    localStorage.setItem('sapms_user', JSON.stringify(data.user));
    localStorage.setItem('sapms_token', data.token);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('sapms_user');
    localStorage.removeItem('sapms_token');
  };

  return (
    <Router>
      <div className="min-h-screen bg-[#f8f9fa] text-slate-900 font-sans">
        <Navbar user={user} onLogout={handleLogout} />
        
        <Routes>
          <Route path="/" element={
            user ? (
              user.role === 'teacher' ? <TeacherDashboard user={user} /> : <StudentDashboard user={user} />
            ) : (
              <div className="max-w-7xl mx-auto px-6 py-20 text-center">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                  <h1 className="text-5xl font-bold text-slate-900 mb-6">Smart Assessment Proof Management</h1>
                  <p className="text-xl text-slate-500 mb-10 max-w-2xl mx-auto">
                    A secure platform for educators to verify student work through photographic and video evidence.
                  </p>
                  <div className="flex justify-center gap-4">
                    <Link to="/login" className="px-8 py-4 bg-indigo-600 text-white rounded-xl font-bold shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all">Get Started</Link>
                    <Link to="/register" className="px-8 py-4 bg-white text-slate-900 border border-slate-200 rounded-xl font-bold hover:bg-slate-50 transition-all">Create Account</Link>
                  </div>
                </motion.div>
              </div>
            )
          } />
          <Route path="/login" element={<AuthPage type="login" onLogin={handleLogin} />} />
          <Route path="/register" element={<AuthPage type="register" onLogin={handleLogin} />} />
          <Route path="/classroom/:id" element={user ? <ClassroomPage user={user} /> : <AuthPage type="login" onLogin={handleLogin} />} />
          <Route path="/assessment/:id" element={user ? <AssessmentPage user={user} /> : <AuthPage type="login" onLogin={handleLogin} />} />
        </Routes>
      </div>
    </Router>
  );
}
