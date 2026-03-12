import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Users, 
  Calendar, 
  Stethoscope, 
  AlertCircle, 
  Search, 
  Plus, 
  ChevronRight,
  Heart,
  Thermometer,
  Wind,
  Clock,
  Lock,
  LogOut
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
interface User {
  username: string;
  role: string;
}

interface Patient {
  id: number;
  name: string;
  age: number;
  gender: string;
  phone: string;
  email: string;
  address: string;
}

interface Doctor {
  id: number;
  name: string;
  specialization: string;
  contact: string;
}

interface Appointment {
  id: number;
  patient_name: string;
  doctor_name: string;
  appointment_date: string;
  appointment_time: string;
  status: string;
}

interface VitalRecord {
  id: number;
  patient_id: number;
  blood_pressure: string;
  heart_rate: number;
  temperature: number;
  respiratory_rate: number;
  recorded_at: string;
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');

  const [view, setView] = useState<'dashboard' | 'patients' | 'doctors' | 'appointments' | 'vitals'>('dashboard');
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [todayAppointments, setTodayAppointments] = useState<Appointment[]>([]);
  const [alerts, setAlerts] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [vitalsHistory, setVitalsHistory] = useState<VitalRecord[]>([]);

  // Form States
  const [patientForm, setPatientForm] = useState({ name: '', age: '', gender: 'Male', phone: '', email: '', address: '' });
  const [doctorForm, setDoctorForm] = useState({ name: '', specialization: '', contact: '' });
  const [appointmentForm, setAppointmentForm] = useState({ patient_id: '', doctor_id: '', date: '', time: '' });
  const [vitalsForm, setVitalsForm] = useState({ patient_id: '', blood_pressure: '', heart_rate: '', temperature: '', respiratory_rate: '' });

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    const [pRes, dRes, aRes] = await Promise.all([
      fetch('/api/patients'),
      fetch('/api/doctors'),
      fetch('/api/appointments/today')
    ]);
    setPatients(await pRes.json());
    setDoctors(await dRes.json());
    setTodayAppointments(await aRes.json());
  };

  const handlePatientSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/patients', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patientForm)
    });
    setPatientForm({ name: '', age: '', gender: 'Male', phone: '', email: '', address: '' });
    fetchData();
    setView('dashboard');
  };

  const handleDoctorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/doctors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(doctorForm)
    });
    setDoctorForm({ name: '', specialization: '', contact: '' });
    fetchData();
    setView('dashboard');
  };

  const handleAppointmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(appointmentForm)
    });
    setAppointmentForm({ patient_id: '', doctor_id: '', date: '', time: '' });
    fetchData();
    setView('dashboard');
  };

  const handleVitalsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/vitals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(vitalsForm)
    });
    const data = await res.json();
    if (data.alerts && data.alerts.length > 0) {
      setAlerts(prev => [...data.alerts, ...prev]);
    }
    setVitalsForm({ patient_id: '', blood_pressure: '', heart_rate: '', temperature: '', respiratory_rate: '' });
    setView('dashboard');
  };

  const fetchPatientHistory = async (patientId: number) => {
    const res = await fetch(`/api/vitals/history/${patientId}`);
    setVitalsHistory(await res.json());
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm)
      });
      const data = await res.json();
      if (data.success) {
        setUser(data.user);
      } else {
        setLoginError(data.message || 'Login failed');
      }
    } catch (err) {
      setLoginError('Connection error');
    }
  };

  const handleLogout = () => {
    setUser(null);
    setView('dashboard');
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-[#E9ECEF] p-10"
        >
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 bg-[#0984E3] rounded-2xl flex items-center justify-center text-white mb-4 shadow-lg shadow-[#0984E3]/20">
              <Activity size={32} />
            </div>
            <h1 className="text-2xl font-bold text-[#2D3436]">HealthLink Login</h1>
            <p className="text-[#636E72] text-sm mt-1">Hospital Management System</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#636E72] uppercase">Username</label>
              <div className="relative">
                <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B2BEC3]" size={18} />
                <input 
                  type="text" 
                  className="w-full pl-12 pr-4 py-4 bg-[#F1F3F5] rounded-xl border-none focus:ring-2 focus:ring-[#0984E3]/20"
                  placeholder="Enter username"
                  value={loginForm.username}
                  onChange={e => setLoginForm({...loginForm, username: e.target.value})}
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[#636E72] uppercase">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B2BEC3]" size={18} />
                <input 
                  type="password" 
                  className="w-full pl-12 pr-4 py-4 bg-[#F1F3F5] rounded-xl border-none focus:ring-2 focus:ring-[#0984E3]/20"
                  placeholder="Enter password"
                  value={loginForm.password}
                  onChange={e => setLoginForm({...loginForm, password: e.target.value})}
                  required
                />
              </div>
            </div>

            {loginError && (
              <p className="text-red-500 text-sm font-medium text-center">{loginError}</p>
            )}

            <button className="w-full py-4 bg-[#0984E3] text-white font-bold rounded-xl hover:bg-[#0873C4] transition-all shadow-lg shadow-[#0984E3]/20">
              Sign In
            </button>

            <div className="pt-4 text-center">
              <p className="text-xs text-[#B2BEC3]">
                Default Credentials: <span className="font-mono text-[#636E72]">admin / admin123</span>
              </p>
            </div>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex font-sans text-[#2D3436]">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-[#E9ECEF] flex flex-col">
        <div className="p-6 border-b border-[#E9ECEF]">
          <div className="flex items-center gap-2 text-[#0984E3] font-bold text-xl">
            <Activity size={28} />
            <span>HealthLink</span>
          </div>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <SidebarItem active={view === 'dashboard'} icon={<Activity size={20}/>} label="Dashboard" onClick={() => setView('dashboard')} />
          <SidebarItem active={view === 'patients'} icon={<Users size={20}/>} label="Patients" onClick={() => setView('patients')} />
          <SidebarItem active={view === 'doctors'} icon={<Stethoscope size={20}/>} label="Doctors" onClick={() => setView('doctors')} />
          <SidebarItem active={view === 'appointments'} icon={<Calendar size={20}/>} label="Appointments" onClick={() => setView('appointments')} />
          <SidebarItem active={view === 'vitals'} icon={<Heart size={20}/>} label="Record Vitals" onClick={() => setView('vitals')} />
        </nav>

        <div className="p-4 border-t border-[#E9ECEF] space-y-4">
          <div className="flex items-center gap-3 px-4 py-2">
            <div className="w-8 h-8 bg-[#0984E3] rounded-lg flex items-center justify-center text-white text-xs font-bold">
              {user.username[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold truncate">{user.username}</p>
              <p className="text-[10px] text-[#B2BEC3] uppercase font-bold">{user.role}</p>
            </div>
            <button onClick={handleLogout} className="text-[#B2BEC3] hover:text-red-500 transition-colors">
              <LogOut size={16} />
            </button>
          </div>
          <div className="bg-[#E1F5FE] p-4 rounded-xl">
            <p className="text-xs font-semibold text-[#01579B] uppercase tracking-wider mb-1">System Status</p>
            <div className="flex items-center gap-2 text-[#0288D1] text-sm font-medium">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              Operational
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-[#E9ECEF] flex items-center justify-between px-8">
          <h1 className="text-lg font-semibold capitalize">{view}</h1>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#B2BEC3]" size={18} />
              <input 
                type="text" 
                placeholder="Search patients..." 
                className="pl-10 pr-4 py-2 bg-[#F1F3F5] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0984E3]/20 w-64"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </header>

        {/* View Content */}
        <div className="flex-1 overflow-y-auto p-8">
          <AnimatePresence mode="wait">
            {view === 'dashboard' && (
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                {/* Stats Grid */}
                <div className="grid grid-cols-4 gap-6">
                  <StatCard label="Total Patients" value={patients.length} icon={<Users className="text-blue-500" />} />
                  <StatCard label="Active Doctors" value={doctors.length} icon={<Stethoscope className="text-emerald-500" />} />
                  <StatCard label="Today's Appointments" value={todayAppointments.length} icon={<Calendar className="text-orange-500" />} />
                  <StatCard label="Active Alerts" value={alerts.length} icon={<AlertCircle className="text-red-500" />} />
                </div>

                <div className="grid grid-cols-3 gap-8">
                  {/* Today's Appointments */}
                  <div className="col-span-2 bg-white rounded-2xl border border-[#E9ECEF] shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-[#E9ECEF] flex justify-between items-center">
                      <h2 className="font-bold flex items-center gap-2">
                        <Calendar size={20} className="text-[#0984E3]" />
                        Today's Schedule
                      </h2>
                    </div>
                    <div className="p-0">
                      {todayAppointments.length > 0 ? (
                        <table className="w-full text-left">
                          <thead className="bg-[#F8F9FA] text-xs uppercase tracking-wider text-[#636E72]">
                            <tr>
                              <th className="px-6 py-4">Patient</th>
                              <th className="px-6 py-4">Doctor</th>
                              <th className="px-6 py-4">Time</th>
                              <th className="px-6 py-4">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E9ECEF]">
                            {todayAppointments.map(app => (
                              <tr key={app.id} className="hover:bg-[#F8F9FA] transition-colors">
                                <td className="px-6 py-4 font-medium">{app.patient_name}</td>
                                <td className="px-6 py-4 text-[#636E72]">{app.doctor_name}</td>
                                <td className="px-6 py-4 text-[#636E72]">{app.appointment_time}</td>
                                <td className="px-6 py-4">
                                  <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-md text-xs font-bold">
                                    {app.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      ) : (
                        <div className="p-12 text-center text-[#B2BEC3]">
                          No appointments scheduled for today.
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Wellness Alerts */}
                  <div className="bg-white rounded-2xl border border-[#E9ECEF] shadow-sm flex flex-col">
                    <div className="p-6 border-b border-[#E9ECEF]">
                      <h2 className="font-bold flex items-center gap-2">
                        <AlertCircle size={20} className="text-red-500" />
                        Wellness Alerts
                      </h2>
                    </div>
                    <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[400px]">
                      {alerts.length > 0 ? (
                        alerts.map((alert, i) => (
                          <motion.div 
                            initial={{ x: 20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            key={i} 
                            className="p-4 bg-red-50 border-l-4 border-red-500 rounded-r-lg text-sm text-red-700 flex items-start gap-3"
                          >
                            <AlertCircle size={16} className="mt-0.5 shrink-0" />
                            {alert}
                          </motion.div>
                        ))
                      ) : (
                        <div className="h-full flex flex-col items-center justify-center text-[#B2BEC3] py-12">
                          <Activity size={48} className="opacity-20 mb-4" />
                          <p>No active alerts</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {view === 'patients' && (
              <motion.div 
                key="patients"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="grid grid-cols-3 gap-8"
              >
                <div className="col-span-1 bg-white p-8 rounded-2xl border border-[#E9ECEF] shadow-sm h-fit">
                  <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                    <Plus size={24} className="text-[#0984E3]" />
                    Register Patient
                  </h2>
                  <form onSubmit={handlePatientSubmit} className="space-y-4">
                    <Input label="Full Name" value={patientForm.name} onChange={v => setPatientForm({...patientForm, name: v})} required />
                    <div className="grid grid-cols-2 gap-4">
                      <Input label="Age" type="number" value={patientForm.age} onChange={v => setPatientForm({...patientForm, age: v})} required />
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-[#636E72] uppercase">Gender</label>
                        <select 
                          className="w-full p-3 bg-[#F1F3F5] rounded-xl border-none focus:ring-2 focus:ring-[#0984E3]/20"
                          value={patientForm.gender}
                          onChange={e => setPatientForm({...patientForm, gender: e.target.value})}
                        >
                          <option>Male</option>
                          <option>Female</option>
                          <option>Other</option>
                        </select>
                      </div>
                    </div>
                    <Input label="Phone" value={patientForm.phone} onChange={v => setPatientForm({...patientForm, phone: v})} required />
                    <Input label="Email" type="email" value={patientForm.email} onChange={v => setPatientForm({...patientForm, email: v})} required />
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#636E72] uppercase">Address</label>
                      <textarea 
                        className="w-full p-3 bg-[#F1F3F5] rounded-xl border-none focus:ring-2 focus:ring-[#0984E3]/20 h-24"
                        value={patientForm.address}
                        onChange={e => setPatientForm({...patientForm, address: e.target.value})}
                      />
                    </div>
                    <button className="w-full py-4 bg-[#0984E3] text-white font-bold rounded-xl hover:bg-[#0873C4] transition-colors shadow-lg shadow-[#0984E3]/20">
                      Register Patient
                    </button>
                  </form>
                </div>

                <div className="col-span-2 space-y-4">
                  <h2 className="text-xl font-bold mb-4">Patient Directory</h2>
                  <div className="grid grid-cols-2 gap-4">
                    {patients.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase())).map(p => (
                      <div key={p.id} className="bg-white p-6 rounded-2xl border border-[#E9ECEF] shadow-sm hover:border-[#0984E3] transition-all cursor-pointer group" onClick={() => { setSelectedPatient(p); fetchPatientHistory(p.id); }}>
                        <div className="flex justify-between items-start mb-4">
                          <div className="w-12 h-12 bg-[#E1F5FE] rounded-full flex items-center justify-center text-[#0984E3] font-bold text-lg">
                            {p.name[0]}
                          </div>
                          <ChevronRight className="text-[#B2BEC3] group-hover:text-[#0984E3] transition-colors" />
                        </div>
                        <h3 className="font-bold text-lg">{p.name}</h3>
                        <p className="text-[#636E72] text-sm mb-2">{p.age} years • {p.gender}</p>
                        <div className="flex items-center gap-2 text-xs text-[#B2BEC3]">
                          <Activity size={12} />
                          ID: HL-{p.id.toString().padStart(4, '0')}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {view === 'doctors' && (
              <motion.div 
                key="doctors"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="grid grid-cols-3 gap-8"
              >
                <div className="col-span-1 bg-white p-8 rounded-2xl border border-[#E9ECEF] shadow-sm h-fit">
                  <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                    <Plus size={24} className="text-[#0984E3]" />
                    Add Doctor
                  </h2>
                  <form onSubmit={handleDoctorSubmit} className="space-y-4">
                    <Input label="Doctor Name" value={doctorForm.name} onChange={v => setDoctorForm({...doctorForm, name: v})} required />
                    <Input label="Specialization" value={doctorForm.specialization} onChange={v => setDoctorForm({...doctorForm, specialization: v})} required />
                    <Input label="Contact Number" value={doctorForm.contact} onChange={v => setDoctorForm({...doctorForm, contact: v})} required />
                    <button className="w-full py-4 bg-[#0984E3] text-white font-bold rounded-xl hover:bg-[#0873C4] transition-colors shadow-lg shadow-[#0984E3]/20">
                      Add Doctor
                    </button>
                  </form>
                </div>

                <div className="col-span-2 space-y-4">
                  <h2 className="text-xl font-bold mb-4">Medical Staff</h2>
                  <div className="grid grid-cols-2 gap-4">
                    {doctors.map(d => (
                      <div key={d.id} className="bg-white p-6 rounded-2xl border border-[#E9ECEF] shadow-sm">
                        <div className="flex items-center gap-4 mb-4">
                          <div className="w-12 h-12 bg-[#E8F5E9] rounded-full flex items-center justify-center text-[#2E7D32]">
                            <Stethoscope size={24} />
                          </div>
                          <div>
                            <h3 className="font-bold text-lg">{d.name}</h3>
                            <p className="text-[#2E7D32] text-sm font-medium">{d.specialization}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-[#636E72]">
                          <Activity size={14} />
                          {d.contact}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {view === 'appointments' && (
              <motion.div 
                key="appointments"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="max-w-2xl mx-auto bg-white p-8 rounded-2xl border border-[#E9ECEF] shadow-sm"
              >
                <h2 className="text-2xl font-bold mb-8 flex items-center gap-2">
                  <Calendar size={28} className="text-[#0984E3]" />
                  Schedule Appointment
                </h2>
                <form onSubmit={handleAppointmentSubmit} className="space-y-6">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#636E72] uppercase">Select Patient</label>
                    <select 
                      className="w-full p-4 bg-[#F1F3F5] rounded-xl border-none focus:ring-2 focus:ring-[#0984E3]/20"
                      value={appointmentForm.patient_id}
                      onChange={e => setAppointmentForm({...appointmentForm, patient_id: e.target.value})}
                      required
                    >
                      <option value="">Choose a patient...</option>
                      {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#636E72] uppercase">Select Doctor</label>
                    <select 
                      className="w-full p-4 bg-[#F1F3F5] rounded-xl border-none focus:ring-2 focus:ring-[#0984E3]/20"
                      value={appointmentForm.doctor_id}
                      onChange={e => setAppointmentForm({...appointmentForm, doctor_id: e.target.value})}
                      required
                    >
                      <option value="">Choose a doctor...</option>
                      {doctors.map(d => <option key={d.id} value={d.id}>{d.name} ({d.specialization})</option>)}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <Input label="Date" type="date" value={appointmentForm.date} onChange={v => setAppointmentForm({...appointmentForm, date: v})} required min={new Date().toISOString().split('T')[0]} />
                    <Input label="Time" type="time" value={appointmentForm.time} onChange={v => setAppointmentForm({...appointmentForm, time: v})} required />
                  </div>

                  <button className="w-full py-4 bg-[#0984E3] text-white font-bold rounded-xl hover:bg-[#0873C4] transition-colors shadow-lg shadow-[#0984E3]/20">
                    Confirm Appointment
                  </button>
                </form>
              </motion.div>
            )}

            {view === 'vitals' && (
              <motion.div 
                key="vitals"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="max-w-2xl mx-auto bg-white p-8 rounded-2xl border border-[#E9ECEF] shadow-sm"
              >
                <h2 className="text-2xl font-bold mb-8 flex items-center gap-2">
                  <Heart size={28} className="text-red-500" />
                  Record Patient Vitals
                </h2>
                <form onSubmit={handleVitalsSubmit} className="space-y-6">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#636E72] uppercase">Select Patient</label>
                    <select 
                      className="w-full p-4 bg-[#F1F3F5] rounded-xl border-none focus:ring-2 focus:ring-[#0984E3]/20"
                      value={vitalsForm.patient_id}
                      onChange={e => setVitalsForm({...vitalsForm, patient_id: e.target.value})}
                      required
                    >
                      <option value="">Choose a patient...</option>
                      {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <Input label="Blood Pressure (e.g. 120/80)" value={vitalsForm.blood_pressure} onChange={v => setVitalsForm({...vitalsForm, blood_pressure: v})} required />
                    <Input label="Heart Rate (BPM)" type="number" value={vitalsForm.heart_rate} onChange={v => setVitalsForm({...vitalsForm, heart_rate: v})} required />
                    <Input label="Temperature (°C)" type="number" step="0.1" value={vitalsForm.temperature} onChange={v => setVitalsForm({...vitalsForm, temperature: v})} required />
                    <Input label="Respiratory Rate" type="number" value={vitalsForm.respiratory_rate} onChange={v => setVitalsForm({...vitalsForm, respiratory_rate: v})} required />
                  </div>

                  <button className="w-full py-4 bg-red-500 text-white font-bold rounded-xl hover:bg-red-600 transition-colors shadow-lg shadow-red-500/20">
                    Save Vitals & Check Alerts
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Patient Detail Modal */}
      <AnimatePresence>
        {selectedPatient && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-end">
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="w-[500px] h-full bg-white shadow-2xl p-8 overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-bold">Patient Profile</h2>
                <button onClick={() => setSelectedPatient(null)} className="p-2 hover:bg-[#F1F3F5] rounded-full">
                  <Plus className="rotate-45" />
                </button>
              </div>

              <div className="space-y-8">
                <div className="flex items-center gap-6">
                  <div className="w-20 h-20 bg-[#0984E3] rounded-3xl flex items-center justify-center text-white text-3xl font-bold">
                    {selectedPatient.name[0]}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">{selectedPatient.name}</h3>
                    <p className="text-[#636E72]">HL-{selectedPatient.id.toString().padStart(4, '0')}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <InfoBox label="Age" value={`${selectedPatient.age} Years`} />
                  <InfoBox label="Gender" value={selectedPatient.gender} />
                  <InfoBox label="Phone" value={selectedPatient.phone} />
                  <InfoBox label="Email" value={selectedPatient.email} />
                </div>

                <div>
                  <h4 className="font-bold mb-4 flex items-center gap-2">
                    <Activity size={18} className="text-[#0984E3]" />
                    Vitals History
                  </h4>
                  <div className="space-y-3">
                    {vitalsHistory.map(v => (
                      <div key={v.id} className="p-4 bg-[#F8F9FA] rounded-xl border border-[#E9ECEF]">
                        <div className="flex justify-between items-center mb-3">
                          <div className="flex items-center gap-2 text-xs font-bold text-[#B2BEC3] uppercase">
                            <Clock size={12} />
                            {new Date(v.recorded_at).toLocaleDateString()}
                          </div>
                          <span className="text-xs font-bold text-[#0984E3]">Stable</span>
                        </div>
                        <div className="grid grid-cols-4 gap-2">
                          <VitalMini icon={<Heart size={12}/>} value={v.heart_rate} unit="bpm" />
                          <VitalMini icon={<Thermometer size={12}/>} value={v.temperature} unit="°C" />
                          <VitalMini icon={<Wind size={12}/>} value={v.respiratory_rate} unit="rpm" />
                          <VitalMini icon={<Activity size={12}/>} value={v.blood_pressure} unit="" />
                        </div>
                      </div>
                    ))}
                    {vitalsHistory.length === 0 && (
                      <p className="text-center text-[#B2BEC3] py-8">No vitals recorded yet.</p>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Helper Components ---

function SidebarItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
        active 
          ? 'bg-[#0984E3] text-white shadow-lg shadow-[#0984E3]/20' 
          : 'text-[#636E72] hover:bg-[#F1F3F5] hover:text-[#2D3436]'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function StatCard({ label, value, icon }: { label: string, value: string | number, icon: React.ReactNode }) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-[#E9ECEF] shadow-sm">
      <div className="flex justify-between items-start mb-4">
        <div className="p-3 bg-[#F8F9FA] rounded-xl">
          {icon}
        </div>
      </div>
      <p className="text-3xl font-bold mb-1">{value}</p>
      <p className="text-sm text-[#636E72] font-medium">{label}</p>
    </div>
  );
}

function Input({ label, ...props }: any) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-bold text-[#636E72] uppercase">{label}</label>
      <input 
        {...props}
        className="w-full p-3 bg-[#F1F3F5] rounded-xl border-none focus:ring-2 focus:ring-[#0984E3]/20 transition-all"
        onChange={e => props.onChange(e.target.value)}
      />
    </div>
  );
}

function InfoBox({ label, value }: { label: string, value: string }) {
  return (
    <div className="p-4 bg-[#F8F9FA] rounded-xl border border-[#E9ECEF]">
      <p className="text-[10px] font-bold text-[#B2BEC3] uppercase mb-1">{label}</p>
      <p className="font-bold text-sm truncate">{value}</p>
    </div>
  );
}

function VitalMini({ icon, value, unit }: { icon: React.ReactNode, value: any, unit: string }) {
  return (
    <div className="flex flex-col items-center p-2 bg-white rounded-lg border border-[#E9ECEF]">
      <div className="text-[#0984E3] mb-1">{icon}</div>
      <p className="text-[10px] font-bold">{value}<span className="text-[8px] ml-0.5 text-[#B2BEC3]">{unit}</span></p>
    </div>
  );
}
