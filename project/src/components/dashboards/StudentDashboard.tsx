import { useState, useEffect } from 'react';
import { supabase, Student, CounsellingSession, LowAttendanceLetter } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import DashboardLayout from '../DashboardLayout';
import { FileText, AlertTriangle, CheckCircle, Clock, Send } from 'lucide-react';

export default function StudentDashboard() {
  const { profile } = useAuth();
  const [student, setStudent] = useState<Student | null>(null);
  const [sessions, setSessions] = useState<CounsellingSession[]>([]);
  const [letters, setLetters] = useState<LowAttendanceLetter[]>([]);
  const [loading, setLoading] = useState(true);
  const [showLetterForm, setShowLetterForm] = useState(false);
  const [letterText, setLetterText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchStudentData();
  }, [profile]);

  const fetchStudentData = async () => {
    if (!profile?.student_id) return;

    setLoading(true);
    try {
      const { data: studentData, error: studentError } = await supabase
        .from('students')
        .select('*')
        .eq('student_id', profile.student_id)
        .single();

      if (studentError) throw studentError;
      setStudent(studentData);

      const { data: sessionsData, error: sessionsError } = await supabase
        .from('counselling_sessions')
        .select('*')
        .eq('student_id', profile.student_id)
        .order('academic_year', { ascending: false })
        .order('sem', { ascending: false })
        .order('session_no', { ascending: false });

      if (sessionsError) throw sessionsError;
      setSessions(sessionsData || []);

      const { data: lettersData, error: lettersError } = await supabase
        .from('low_attendance_letters')
        .select('*')
        .eq('student_id', profile.student_id)
        .order('submitted_at', { ascending: false });

      if (lettersError) throw lettersError;
      setLetters(lettersData || []);
    } catch (error) {
      console.error('Error fetching student data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignSession = async (sessionId: string) => {
    try {
      const { error } = await supabase
        .from('counselling_sessions')
        .update({ student_signature: true })
        .eq('id', sessionId);

      if (error) throw error;

      setSessions(sessions.map(s =>
        s.id === sessionId ? { ...s, student_signature: true } : s
      ));

      alert('Session acknowledged successfully');
    } catch (error) {
      console.error('Error signing session:', error);
      alert('Failed to acknowledge session');
    }
  };

  const handleSubmitLetter = async (sessionId: string, attendance: number) => {
    if (!letterText.trim()) {
      alert('Please write your explanation letter');
      return;
    }

    if (!student) return;

    setSubmitting(true);
    try {
      const { error } = await supabase
        .from('low_attendance_letters')
        .insert({
          student_id: student.student_id,
          academic_year: '2025-26',
          sem: student.current_sem,
          session_id: sessionId,
          attendance_percentage: attendance,
          explanation_letter: letterText,
          status: 'pending'
        });

      if (error) throw error;

      alert('Explanation letter submitted successfully');
      setShowLetterForm(false);
      setLetterText('');
      fetchStudentData();
    } catch (error) {
      console.error('Error submitting letter:', error);
      alert('Failed to submit letter');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const configs: Record<string, { bg: string; text: string; icon: any }> = {
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: Clock },
      counsellor_approved: { bg: 'bg-blue-100', text: 'text-blue-800', icon: Clock },
      incharge_approved: { bg: 'bg-cyan-100', text: 'text-cyan-800', icon: Clock },
      hod_approved: { bg: 'bg-indigo-100', text: 'text-indigo-800', icon: Clock },
      director_approved: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
      rejected: { bg: 'bg-red-100', text: 'text-red-800', icon: AlertTriangle }
    };

    const config = configs[status] || configs.pending;
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
        <Icon className="w-3 h-3" />
        {status.replace('_', ' ').toUpperCase()}
      </span>
    );
  };

  if (loading) {
    return (
      <DashboardLayout title="My Dashboard">
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Loading your data...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (!student) {
    return (
      <DashboardLayout title="My Dashboard">
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <p className="text-red-600">Student profile not found</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="My Dashboard">
      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Student Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-gray-600">Roll Number</p>
              <p className="font-medium text-gray-900">{student.student_id}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Registration Number</p>
              <p className="font-medium text-gray-900">{student.reg_no}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Branch</p>
              <p className="font-medium text-gray-900">{student.branch}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Section</p>
              <p className="font-medium text-gray-900">{student.section}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Current Year/Semester</p>
              <p className="font-medium text-gray-900">Year {student.current_year} / Sem {student.current_sem}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Batch</p>
              <p className="font-medium text-gray-900">{student.batch}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Counselling Sessions</h3>
          {sessions.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No counselling sessions yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {sessions.map((session) => (
                <div key={session.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h4 className="font-medium text-gray-900">
                        Session {session.session_no} - {session.academic_year} (Sem {session.sem})
                      </h4>
                      <p className="text-sm text-gray-600 mt-1">
                        Date: {new Date(session.date_of_counselling).toLocaleDateString()}
                      </p>
                    </div>
                    {session.attendance_percentage !== null && (
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        session.attendance_percentage >= 75
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        Attendance: {session.attendance_percentage}%
                      </span>
                    )}
                  </div>

                  {session.performance_summary && (
                    <div className="mb-3">
                      <p className="text-sm font-medium text-gray-700 mb-1">Performance Summary</p>
                      <p className="text-sm text-gray-600">{session.performance_summary}</p>
                    </div>
                  )}

                  {session.counsellor_remarks && (
                    <div className="mb-3">
                      <p className="text-sm font-medium text-gray-700 mb-1">Counsellor Remarks</p>
                      <p className="text-sm text-gray-600">{session.counsellor_remarks}</p>
                    </div>
                  )}

                  {session.action_plan && (
                    <div className="mb-3">
                      <p className="text-sm font-medium text-gray-700 mb-1">Action Plan</p>
                      <p className="text-sm text-gray-600">{session.action_plan}</p>
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
                    <div className="flex items-center gap-4 text-sm">
                      <span className={`flex items-center gap-1 ${
                        session.counsellor_signature ? 'text-green-600' : 'text-gray-400'
                      }`}>
                        {session.counsellor_signature ? <CheckCircle className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                        Counsellor Signed
                      </span>
                      <span className={`flex items-center gap-1 ${
                        session.student_signature ? 'text-green-600' : 'text-gray-400'
                      }`}>
                        {session.student_signature ? <CheckCircle className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                        Student Acknowledged
                      </span>
                    </div>

                    {!session.student_signature && (
                      <button
                        onClick={() => handleSignSession(session.id)}
                        className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition"
                      >
                        Acknowledge Session
                      </button>
                    )}
                  </div>

                  {session.attendance_percentage !== null &&
                   session.attendance_percentage < 75 &&
                   !letters.find(l => l.session_id === session.id) && (
                    <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                      <div className="flex items-start gap-3 mb-3">
                        <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-red-900">Low Attendance Alert</p>
                          <p className="text-sm text-red-700 mt-1">
                            Your attendance is below 75%. Please submit an explanation letter.
                          </p>
                        </div>
                      </div>

                      {showLetterForm ? (
                        <div className="space-y-3">
                          <textarea
                            value={letterText}
                            onChange={(e) => setLetterText(e.target.value)}
                            rows={5}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm"
                            placeholder="Write your explanation for low attendance..."
                          />
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleSubmitLetter(session.id, session.attendance_percentage!)}
                              disabled={submitting}
                              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                            >
                              <Send className="w-4 h-4" />
                              {submitting ? 'Submitting...' : 'Submit Letter'}
                            </button>
                            <button
                              onClick={() => {
                                setShowLetterForm(false);
                                setLetterText('');
                              }}
                              className="px-4 py-2 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50 transition"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => setShowLetterForm(true)}
                          className="flex items-center gap-2 px-4 py-2 bg-white border border-red-300 text-red-700 text-sm rounded-lg hover:bg-red-50 transition"
                        >
                          <FileText className="w-4 h-4" />
                          Write Explanation Letter
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {letters.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Explanation Letters</h3>
            <div className="space-y-3">
              {letters.map((letter) => (
                <div key={letter.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-medium text-gray-900">
                        {letter.academic_year} - Semester {letter.sem}
                      </p>
                      <p className="text-sm text-gray-600">
                        Submitted: {new Date(letter.submitted_at).toLocaleString()}
                      </p>
                      <p className="text-sm text-gray-600">
                        Attendance: {letter.attendance_percentage}%
                      </p>
                    </div>
                    {getStatusBadge(letter.status)}
                  </div>

                  {letter.status === 'rejected' && letter.rejection_reason && (
                    <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded">
                      <p className="text-sm font-medium text-red-900">Rejection Reason</p>
                      <p className="text-sm text-red-700 mt-1">{letter.rejection_reason}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
