import { useState, useEffect } from 'react';
import { supabase, Student, CounsellingSession } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { ArrowLeft, Save, AlertTriangle } from 'lucide-react';

interface CounsellingSessionFormProps {
  studentId: string;
  onBack: () => void;
  onComplete: () => void;
}

export default function CounsellingSessionForm({ studentId, onBack, onComplete }: CounsellingSessionFormProps) {
  const { profile } = useAuth();
  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sessions, setSessions] = useState<CounsellingSession[]>([]);

  const [formData, setFormData] = useState({
    sessionNo: 1,
    dateOfCounselling: new Date().toISOString().split('T')[0],
    attendancePercentage: '',
    performanceSummary: '',
    behavioralObservations: '',
    strengths: '',
    weaknesses: '',
    actionPlan: '',
    counsellorRemarks: ''
  });

  useEffect(() => {
    fetchStudentData();
  }, [studentId]);

  const fetchStudentData = async () => {
    try {
      const { data: studentData, error: studentError } = await supabase
        .from('students')
        .select('*')
        .eq('student_id', studentId)
        .single();

      if (studentError) throw studentError;
      setStudent(studentData);

      const { data: sessionsData } = await supabase
        .from('counselling_sessions')
        .select('*')
        .eq('student_id', studentId)
        .eq('academic_year', '2025-26')
        .eq('sem', studentData.current_sem)
        .order('session_no');

      setSessions(sessionsData || []);
    } catch (error) {
      console.error('Error fetching student:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!student) return;

    const attendance = parseFloat(formData.attendancePercentage);
    if (isNaN(attendance) || attendance < 0 || attendance > 100) {
      alert('Please enter a valid attendance percentage (0-100)');
      return;
    }

    setSaving(true);
    try {
      const { error: sessionError } = await supabase
        .from('counselling_sessions')
        .insert({
          student_id: studentId,
          academic_year: '2025-26',
          sem: student.current_sem,
          session_no: formData.sessionNo,
          date_of_counselling: formData.dateOfCounselling,
          attendance_percentage: attendance,
          performance_summary: formData.performanceSummary,
          behavioral_observations: formData.behavioralObservations,
          strengths: formData.strengths,
          weaknesses: formData.weaknesses,
          action_plan: formData.actionPlan,
          counsellor_remarks: formData.counsellorRemarks,
          counsellor_signature: true
        });

      if (sessionError) throw sessionError;

      alert('Counselling session saved successfully!');
      onComplete();
    } catch (error: any) {
      console.error('Error saving session:', error);
      if (error.code === '23505') {
        alert('A session with this number already exists for this semester');
      } else {
        alert('Failed to save session. Please try again.');
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-12 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="text-gray-600 mt-4">Loading student data...</p>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-12 text-center">
        <p className="text-red-600">Student not found</p>
        <button onClick={onBack} className="mt-4 text-blue-600 hover:text-blue-800">
          Go Back
        </button>
      </div>
    );
  }

  const availableSessions = [1, 2, 3].filter(
    n => !sessions.find(s => s.session_no === n)
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-gray-900">{student.name}</h3>
            <div className="flex items-center gap-4 text-sm text-gray-600 mt-2">
              <span>Roll: {student.student_id}</span>
              <span>{student.branch} - {student.section}</span>
              <span>Year {student.current_year} / Sem {student.current_sem}</span>
            </div>
          </div>
        </div>

        {sessions.length > 0 && (
          <div className="mb-6 p-4 bg-blue-50 rounded-lg">
            <h4 className="text-sm font-medium text-blue-900 mb-2">Previous Sessions</h4>
            <div className="flex gap-2">
              {sessions.map(s => (
                <span key={s.id} className="px-3 py-1 bg-blue-200 text-blue-900 rounded-full text-sm">
                  Session {s.session_no}
                </span>
              ))}
            </div>
          </div>
        )}

        {availableSessions.length === 0 ? (
          <div className="p-6 bg-yellow-50 border border-yellow-200 rounded-lg text-center">
            <AlertTriangle className="w-12 h-12 text-yellow-600 mx-auto mb-4" />
            <p className="text-yellow-900 font-medium">All counselling sessions completed</p>
            <p className="text-yellow-700 text-sm mt-2">This student has completed all 3 sessions for this semester</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Session Number
                </label>
                <select
                  value={formData.sessionNo}
                  onChange={(e) => setFormData({ ...formData, sessionNo: Number(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  required
                >
                  {availableSessions.map(n => (
                    <option key={n} value={n}>Session {n}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date of Counselling
                </label>
                <input
                  type="date"
                  value={formData.dateOfCounselling}
                  onChange={(e) => setFormData({ ...formData, dateOfCounselling: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Attendance Percentage
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  value={formData.attendancePercentage}
                  onChange={(e) => setFormData({ ...formData, attendancePercentage: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="75.50"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Performance Summary
              </label>
              <textarea
                value={formData.performanceSummary}
                onChange={(e) => setFormData({ ...formData, performanceSummary: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                placeholder="Overall academic performance summary..."
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Behavioral Observations
              </label>
              <textarea
                value={formData.behavioralObservations}
                onChange={(e) => setFormData({ ...formData, behavioralObservations: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                placeholder="Personal and behavioral observations..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Strengths
                </label>
                <textarea
                  value={formData.strengths}
                  onChange={(e) => setFormData({ ...formData, strengths: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="Student's strengths..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Weaknesses / Areas for Improvement
                </label>
                <textarea
                  value={formData.weaknesses}
                  onChange={(e) => setFormData({ ...formData, weaknesses: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="Areas needing improvement..."
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Action Plan / Suggestions
              </label>
              <textarea
                value={formData.actionPlan}
                onChange={(e) => setFormData({ ...formData, actionPlan: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                placeholder="Action plan and recommendations..."
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Counsellor Remarks
              </label>
              <textarea
                value={formData.counsellorRemarks}
                onChange={(e) => setFormData({ ...formData, counsellorRemarks: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                placeholder="Additional counsellor remarks..."
                required
              />
            </div>

            {parseFloat(formData.attendancePercentage) < 75 && formData.attendancePercentage !== '' && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-red-900">Low Attendance Alert</p>
                    <p className="text-sm text-red-700 mt-1">
                      The student will be prompted to submit an explanation letter after this session is saved.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-4 pt-4 border-t border-gray-200">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Session'}
              </button>
              <button
                type="button"
                onClick={onBack}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
