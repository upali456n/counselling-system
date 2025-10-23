import { useState, useEffect } from 'react';
import { supabase, Student, CounsellingSession } from '../../lib/supabase';
import DashboardLayout from '../DashboardLayout';
import { Search, FileText, Download, CheckCircle } from 'lucide-react';
import LowAttendanceApprovals from '../approvals/LowAttendanceApprovals';

const BRANCHES = ['CSE', 'CSE-AIML', 'CSE-DS', 'AIDS', 'IT', 'EEE', 'ECE', 'MECH', 'CIVIL', 'SH'];
const SECTIONS = ['A', 'B', 'C', 'D'];
const ACADEMIC_YEARS = ['2024-25', '2025-26', '2026-27'];
const YEARS_OF_STUDY = [
  { label: '1st Yr - 1st Sem', value: 1 },
  { label: '1st Yr - 2nd Sem', value: 2 },
  { label: '2nd Yr - 1st Sem', value: 3 },
  { label: '2nd Yr - 2nd Sem', value: 4 },
  { label: '3rd Yr - 1st Sem', value: 5 },
  { label: '3rd Yr - 2nd Sem', value: 6 },
  { label: 'Final Yr - 1st Sem', value: 7 },
  { label: 'Final Yr - 2nd Sem', value: 8 }
];

interface StudentWithSession extends Student {
  latest_session?: CounsellingSession;
  counsellor_name?: string;
}

export default function DirectorDashboard() {
  const [academicYear, setAcademicYear] = useState('2025-26');
  const [semester, setSemester] = useState(1);
  const [branch, setBranch] = useState('');
  const [section, setSection] = useState('');
  const [students, setStudents] = useState<StudentWithSession[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'students' | 'approvals'>('students');

  const fetchStudents = async () => {
    if (!branch || !section) return;

    setLoading(true);
    try {
      let query = supabase
        .from('students')
        .select('*')
        .eq('branch', branch)
        .eq('section', section)
        .eq('current_sem', semester)
        .eq('status', 'active')
        .order('student_id');

      const { data: studentsData, error: studentsError } = await query;
      if (studentsError) throw studentsError;

      if (studentsData && studentsData.length > 0) {
        const studentIds = studentsData.map(s => s.student_id);

        const { data: sessionsData } = await supabase
          .from('counselling_sessions')
          .select('*')
          .in('student_id', studentIds)
          .eq('academic_year', academicYear)
          .eq('sem', semester)
          .order('session_no', { ascending: false });

        const { data: assignmentsData } = await supabase
          .from('counsellor_assignment')
          .select('student_id, counsellor_name')
          .in('student_id', studentIds)
          .eq('academic_year', academicYear)
          .eq('sem', semester);

        const studentsWithData = studentsData.map(student => {
          const latestSession = sessionsData?.find(s => s.student_id === student.student_id);
          const assignment = assignmentsData?.find(a => a.student_id === student.student_id);
          return {
            ...student,
            latest_session: latestSession,
            counsellor_name: assignment?.counsellor_name
          };
        });

        setStudents(studentsWithData);
      } else {
        setStudents([]);
      }
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout title="Director Dashboard">
      <div className="space-y-6">
        <div className="flex gap-4 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('students')}
            className={`px-4 py-2 font-medium transition ${
              activeTab === 'students'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Student Records
          </button>
          <button
            onClick={() => setActiveTab('approvals')}
            className={`px-4 py-2 font-medium transition ${
              activeTab === 'approvals'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Low Attendance Approvals
          </button>
        </div>

        {activeTab === 'students' && (
          <>
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Filter Students</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Academic Year
                  </label>
                  <select
                    value={academicYear}
                    onChange={(e) => setAcademicYear(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  >
                    {ACADEMIC_YEARS.map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Year of Study
                  </label>
                  <select
                    value={semester}
                    onChange={(e) => setSemester(Number(e.target.value))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  >
                    {YEARS_OF_STUDY.map(year => (
                      <option key={year.value} value={year.value}>{year.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Branch
                  </label>
                  <select
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  >
                    <option value="">Select Branch</option>
                    {BRANCHES.map(b => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Section
                  </label>
                  <select
                    value={section}
                    onChange={(e) => setSection(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  >
                    <option value="">Select Section</option>
                    {SECTIONS.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-4">
                <button
                  onClick={fetchStudents}
                  disabled={!branch || !section || loading}
                  className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Search className="w-4 h-4" />
                  {loading ? 'Loading...' : 'Fetch Data'}
                </button>
              </div>
            </div>

            {students.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Roll No
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Name
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Counsellor
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Attendance %
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Last Session
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {students.map((student) => (
                        <tr key={student.student_id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {student.student_id}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {student.name}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {student.counsellor_name || '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            {student.latest_session?.attendance_percentage ? (
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                student.latest_session.attendance_percentage >= 75
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-red-100 text-red-800'
                              }`}>
                                {student.latest_session.attendance_percentage}%
                              </span>
                            ) : (
                              <span className="text-gray-400">-</span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {student.latest_session?.date_of_counselling
                              ? new Date(student.latest_session.date_of_counselling).toLocaleDateString()
                              : '-'
                            }
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <button className="flex items-center gap-1 text-blue-600 hover:text-blue-800">
                              <FileText className="w-4 h-4" />
                              View
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {!loading && students.length === 0 && branch && section && (
              <div className="bg-white rounded-lg shadow-sm p-12 text-center">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No students found for the selected criteria</p>
              </div>
            )}
          </>
        )}

        {activeTab === 'approvals' && (
          <LowAttendanceApprovals role="director" />
        )}
      </div>
    </DashboardLayout>
  );
}
