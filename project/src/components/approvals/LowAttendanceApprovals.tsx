import { useState, useEffect } from 'react';
import { supabase, LowAttendanceLetter, UserRole } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { CheckCircle, XCircle, Clock, FileText, ChevronDown, ChevronUp } from 'lucide-react';

interface LowAttendanceApprovalsProps {
  role: UserRole;
  branch?: string;
  section?: string;
}

interface LetterWithStudent extends LowAttendanceLetter {
  student_name?: string;
  student_branch?: string;
  student_section?: string;
}

export default function LowAttendanceApprovals({ role, branch, section }: LowAttendanceApprovalsProps) {
  const { profile } = useAuth();
  const [letters, setLetters] = useState<LetterWithStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedLetter, setExpandedLetter] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [filterBranch, setFilterBranch] = useState(branch || '');
  const [filterSection, setFilterSection] = useState(section || '');
  const [showBulkApprove, setShowBulkApprove] = useState(false);

  const BRANCHES = ['CSE', 'CSE-AIML', 'CSE-DS', 'AIDS', 'IT', 'EEE', 'ECE', 'MECH', 'CIVIL', 'SH'];
  const SECTIONS = ['A', 'B', 'C', 'D'];

  useEffect(() => {
    fetchLetters();
  }, [filterBranch, filterSection]);

  const fetchLetters = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('low_attendance_letters')
        .select(`
          *,
          students!inner(name, branch, section)
        `);

      if (role === 'counsellor') {
        query = query.eq('status', 'pending');
      } else if (role === 'incharge') {
        query = query.eq('status', 'counsellor_approved');
      } else if (role === 'hod') {
        query = query.eq('status', 'incharge_approved');
        if (profile?.branch) {
          query = query.eq('students.branch', profile.branch);
        }
      } else if (role === 'director' || role === 'principal') {
        query = query.eq('status', 'hod_approved');
      }

      if (filterBranch) {
        query = query.eq('students.branch', filterBranch);
      }

      if (filterSection) {
        query = query.eq('students.section', filterSection);
      }

      query = query.order('submitted_at', { ascending: false });

      const { data, error } = await query;
      if (error) throw error;

      const lettersWithStudents = data?.map((item: any) => ({
        ...item,
        student_name: item.students.name,
        student_branch: item.students.branch,
        student_section: item.students.section
      })) || [];

      setLetters(lettersWithStudents);
    } catch (error) {
      console.error('Error fetching letters:', error);
    } finally {
      setLoading(false);
    }
  };

  const approveLetter = async (letterId: string, comments?: string) => {
    setActionLoading(letterId);
    try {
      let updateData: any = {};
      let newStatus = '';

      if (role === 'counsellor') {
        updateData = {
          status: 'counsellor_approved',
          counsellor_approved_at: new Date().toISOString(),
          counsellor_approved_by: profile?.id,
          counsellor_comments: comments
        };
        newStatus = 'counsellor_approved';
      } else if (role === 'incharge') {
        updateData = {
          status: 'incharge_approved',
          incharge_approved_at: new Date().toISOString(),
          incharge_approved_by: profile?.id,
          incharge_comments: comments
        };
        newStatus = 'incharge_approved';
      } else if (role === 'hod') {
        updateData = {
          status: 'hod_approved',
          hod_approved_at: new Date().toISOString(),
          hod_approved_by: profile?.id,
          hod_comments: comments
        };
        newStatus = 'hod_approved';
      } else if (role === 'director' || role === 'principal') {
        updateData = {
          status: 'director_approved',
          director_approved_at: new Date().toISOString(),
          director_approved_by: profile?.id,
          director_comments: comments
        };
        newStatus = 'director_approved';
      }

      const { error } = await supabase
        .from('low_attendance_letters')
        .update(updateData)
        .eq('id', letterId);

      if (error) throw error;

      setLetters(letters.filter(l => l.id !== letterId));
    } catch (error) {
      console.error('Error approving letter:', error);
      alert('Failed to approve letter');
    } finally {
      setActionLoading(null);
    }
  };

  const rejectLetter = async (letterId: string, reason: string) => {
    if (!reason.trim()) {
      alert('Please provide a reason for rejection');
      return;
    }

    setActionLoading(letterId);
    try {
      const { error } = await supabase
        .from('low_attendance_letters')
        .update({
          status: 'rejected',
          rejection_reason: reason,
          rejected_by: profile?.id,
          rejected_at: new Date().toISOString()
        })
        .eq('id', letterId);

      if (error) throw error;

      setLetters(letters.filter(l => l.id !== letterId));
    } catch (error) {
      console.error('Error rejecting letter:', error);
      alert('Failed to reject letter');
    } finally {
      setActionLoading(null);
    }
  };

  const bulkApproveBySection = async () => {
    if (!filterBranch || !filterSection) {
      alert('Please select both branch and section');
      return;
    }

    if (!confirm(`Approve all pending letters for ${filterBranch} - Section ${filterSection}?`)) {
      return;
    }

    setLoading(true);
    try {
      const sectionLetters = letters.filter(
        l => l.student_branch === filterBranch && l.student_section === filterSection
      );

      for (const letter of sectionLetters) {
        await approveLetter(letter.id);
      }

      alert('All section letters approved successfully');
      await fetchLetters();
    } catch (error) {
      console.error('Error bulk approving:', error);
      alert('Failed to bulk approve letters');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'counsellor_approved': return 'bg-blue-100 text-blue-800';
      case 'incharge_approved': return 'bg-cyan-100 text-cyan-800';
      case 'hod_approved': return 'bg-indigo-100 text-indigo-800';
      case 'director_approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-12 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="text-gray-600 mt-4">Loading letters...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {(role === 'director' || role === 'principal' || role === 'hod') && (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Filter Letters</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Branch</label>
              <select
                value={filterBranch}
                onChange={(e) => setFilterBranch(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="">All Branches</option>
                {BRANCHES.map(b => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Section</label>
              <select
                value={filterSection}
                onChange={(e) => setFilterSection(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="">All Sections</option>
                {SECTIONS.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {filterBranch && filterSection && letters.length > 0 && (
              <div className="flex items-end">
                <button
                  onClick={bulkApproveBySection}
                  className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-4 h-4" />
                  Approve All ({letters.length})
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {letters.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No pending approvals</p>
        </div>
      ) : (
        <div className="space-y-4">
          {letters.map((letter) => (
            <div key={letter.id} className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {letter.student_name}
                      </h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(letter.status)}`}>
                        {letter.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span>Roll: {letter.student_id}</span>
                      <span>{letter.student_branch} - {letter.student_section}</span>
                      <span>Attendance: <span className="font-medium text-red-600">{letter.attendance_percentage}%</span></span>
                      <span>{new Date(letter.submitted_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => setExpandedLetter(expandedLetter === letter.id ? null : letter.id)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition"
                  >
                    {expandedLetter === letter.id ? (
                      <ChevronUp className="w-5 h-5 text-gray-600" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-600" />
                    )}
                  </button>
                </div>

                {expandedLetter === letter.id && (
                  <div className="mt-4 space-y-4">
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h4 className="text-sm font-medium text-gray-900 mb-2">Explanation Letter</h4>
                      <p className="text-sm text-gray-700 whitespace-pre-wrap">{letter.explanation_letter}</p>
                    </div>

                    {(letter.counsellor_comments || letter.incharge_comments || letter.hod_comments || letter.director_comments) && (
                      <div className="space-y-2">
                        <h4 className="text-sm font-medium text-gray-900">Approval History</h4>
                        {letter.counsellor_comments && (
                          <div className="text-sm text-gray-600 bg-blue-50 p-3 rounded">
                            <strong>Counsellor:</strong> {letter.counsellor_comments}
                          </div>
                        )}
                        {letter.incharge_comments && (
                          <div className="text-sm text-gray-600 bg-cyan-50 p-3 rounded">
                            <strong>Incharge:</strong> {letter.incharge_comments}
                          </div>
                        )}
                        {letter.hod_comments && (
                          <div className="text-sm text-gray-600 bg-indigo-50 p-3 rounded">
                            <strong>HOD:</strong> {letter.hod_comments}
                          </div>
                        )}
                        {letter.director_comments && (
                          <div className="text-sm text-gray-600 bg-green-50 p-3 rounded">
                            <strong>Director:</strong> {letter.director_comments}
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex gap-3 pt-4 border-t border-gray-200">
                      <button
                        onClick={() => {
                          const comments = prompt('Add comments (optional):');
                          if (comments !== null) {
                            approveLetter(letter.id, comments || undefined);
                          }
                        }}
                        disabled={actionLoading === letter.id}
                        className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Approve
                      </button>
                      <button
                        onClick={() => {
                          const reason = prompt('Reason for rejection:');
                          if (reason) {
                            rejectLetter(letter.id, reason);
                          }
                        }}
                        disabled={actionLoading === letter.id}
                        className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition disabled:opacity-50"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
