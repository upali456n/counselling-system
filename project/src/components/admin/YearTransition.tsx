import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { CalendarRange, AlertTriangle, ArrowRight } from 'lucide-react';

export default function YearTransition() {
  const { profile } = useAuth();
  const [fromYear, setFromYear] = useState('2025-26');
  const [toYear, setToYear] = useState('2026-27');
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string; details?: any } | null>(null);

  const handleTransition = async () => {
    if (!confirm(`Are you sure you want to transition from ${fromYear} to ${toYear}? This will:\n\n- Promote all active students to next semester/year\n- Mark final year students as passed out\n- This action cannot be undone!`)) {
      return;
    }

    setProcessing(true);
    setResult(null);

    try {
      const { data: students, error: fetchError } = await supabase
        .from('students')
        .select('*')
        .eq('status', 'active');

      if (fetchError) throw fetchError;

      if (!students || students.length === 0) {
        throw new Error('No active students found');
      }

      let promoted = 0;
      let passedOut = 0;

      for (const student of students) {
        let newSem = student.current_sem + 1;
        let newYear = student.current_year;
        let newStatus = student.status;

        if (newSem > 2) {
          newSem = 1;
          newYear += 1;
        }

        if (newYear > 4 || student.current_sem === 8) {
          newStatus = 'passed_out';
          passedOut++;
        } else {
          promoted++;
        }

        const { error: updateError } = await supabase
          .from('students')
          .update({
            current_year: newYear,
            current_sem: newSem,
            status: newStatus,
            updated_at: new Date().toISOString()
          })
          .eq('student_id', student.student_id);

        if (updateError) {
          console.error(`Error updating student ${student.student_id}:`, updateError);
        }
      }

      const { error: logError } = await supabase
        .from('year_transition_log')
        .insert({
          from_academic_year: fromYear,
          to_academic_year: toYear,
          performed_by: profile?.id,
          students_promoted: promoted,
          students_passed_out: passedOut,
          notes: `Automatic year transition performed by ${profile?.name}`
        });

      if (logError) console.error('Log error:', logError);

      setResult({
        success: true,
        message: 'Year transition completed successfully!',
        details: { promoted, passedOut, total: students.length }
      });
    } catch (error: any) {
      console.error('Transition error:', error);
      setResult({
        success: false,
        message: error.message || 'Year transition failed'
      });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-yellow-900">Important Warning</p>
            <p className="text-sm text-yellow-700 mt-1">
              Year transition is a critical operation that will:
            </p>
            <ul className="list-disc list-inside text-sm text-yellow-700 mt-2 space-y-1">
              <li>Promote all active students to the next semester</li>
              <li>Mark 8th semester students as "Passed Out"</li>
              <li>This operation cannot be undone</li>
              <li>Ensure you have backed up your data before proceeding</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Academic Year Transition</h3>

        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                From Academic Year
              </label>
              <select
                value={fromYear}
                onChange={(e) => setFromYear(e.target.value)}
                disabled={processing}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="2024-25">2024-25</option>
                <option value="2025-26">2025-26</option>
                <option value="2026-27">2026-27</option>
              </select>
            </div>

            <div className="mt-8">
              <ArrowRight className="w-6 h-6 text-gray-400" />
            </div>

            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                To Academic Year
              </label>
              <select
                value={toYear}
                onChange={(e) => setToYear(e.target.value)}
                disabled={processing}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="2025-26">2025-26</option>
                <option value="2026-27">2026-27</option>
                <option value="2027-28">2027-28</option>
              </select>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-200">
            <button
              onClick={handleTransition}
              disabled={processing || fromYear === toYear}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <CalendarRange className="w-5 h-5" />
              {processing ? 'Processing...' : 'Execute Year Transition'}
            </button>
          </div>

          {result && (
            <div className={`p-4 rounded-lg ${
              result.success
                ? 'bg-green-50 border border-green-200'
                : 'bg-red-50 border border-red-200'
            }`}>
              <div className="flex items-start gap-3">
                <div>
                  <p className={`text-sm font-medium ${
                    result.success ? 'text-green-900' : 'text-red-900'
                  }`}>
                    {result.success ? 'Transition Successful' : 'Transition Failed'}
                  </p>
                  <p className={`text-sm mt-1 ${
                    result.success ? 'text-green-700' : 'text-red-700'
                  }`}>
                    {result.message}
                  </p>
                  {result.details && (
                    <div className="mt-3 space-y-1">
                      <p className="text-sm text-green-700">
                        <strong>Students Promoted:</strong> {result.details.promoted}
                      </p>
                      <p className="text-sm text-green-700">
                        <strong>Students Passed Out:</strong> {result.details.passedOut}
                      </p>
                      <p className="text-sm text-green-700">
                        <strong>Total Processed:</strong> {result.details.total}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
