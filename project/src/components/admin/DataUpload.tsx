import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Upload, FileSpreadsheet, CheckCircle, AlertCircle } from 'lucide-react';

export default function DataUpload() {
  const { profile } = useAuth();
  const [uploadType, setUploadType] = useState<'students' | 'counsellors'>('students');
  const [academicYear, setAcademicYear] = useState('2025-26');
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        setUploading(true);
        setResult(null);

        const text = event.target?.result as string;
        const lines = text.split('\n').filter(line => line.trim());

        if (lines.length < 2) {
          throw new Error('File must contain headers and at least one data row');
        }

        const headers = lines[0].split(',').map(h => h.trim());

        if (uploadType === 'students') {
          await uploadStudents(lines.slice(1), headers);
        } else {
          await uploadCounsellorAssignments(lines.slice(1), headers);
        }

        setResult({ success: true, message: `Successfully uploaded ${lines.length - 1} records` });
      } catch (error: any) {
        console.error('Upload error:', error);
        setResult({ success: false, message: error.message || 'Upload failed' });
      } finally {
        setUploading(false);
        e.target.value = '';
      }
    };

    reader.readAsText(file);
  };

  const uploadStudents = async (lines: string[], headers: string[]) => {
    const students = lines.map(line => {
      const values = line.split(',').map(v => v.trim());
      const student: any = {};

      headers.forEach((header, index) => {
        const value = values[index];
        switch (header.toLowerCase()) {
          case 'roll_no':
          case 'student_id':
            student.student_id = value;
            break;
          case 'reg_no':
          case 'registration_no':
            student.reg_no = value;
            break;
          case 'name':
            student.name = value;
            break;
          case 'branch':
            student.branch = value;
            break;
          case 'section':
            student.section = value;
            break;
          case 'batch':
            student.batch = value;
            break;
          case 'admission_year':
            student.admission_year = parseInt(value);
            break;
          case 'current_year':
            student.current_year = parseInt(value) || 1;
            break;
          case 'current_sem':
            student.current_sem = parseInt(value) || 1;
            break;
          case 'contact_number':
            student.contact_number = value;
            break;
          case 'parent_name':
            student.parent_name = value;
            break;
          case 'parent_contact':
            student.parent_contact = value;
            break;
        }
      });

      student.status = 'active';
      return student;
    });

    for (const student of students) {
      const { error } = await supabase
        .from('students')
        .upsert(student, { onConflict: 'student_id' });

      if (error) throw error;
    }

    const { error: logError } = await supabase
      .from('upload_logs')
      .insert({
        academic_year: academicYear,
        upload_type: 'Student List',
        uploaded_by: profile?.id,
        records_count: students.length,
        status: 'success'
      });

    if (logError) console.error('Log error:', logError);
  };

  const uploadCounsellorAssignments = async (lines: string[], headers: string[]) => {
    const assignments = lines.map(line => {
      const values = line.split(',').map(v => v.trim());
      const assignment: any = {
        academic_year: academicYear,
        uploaded_by: profile?.id
      };

      headers.forEach((header, index) => {
        const value = values[index];
        switch (header.toLowerCase()) {
          case 'student_id':
          case 'roll_no':
            assignment.student_id = value;
            break;
          case 'sem':
          case 'semester':
            assignment.sem = parseInt(value);
            break;
          case 'counsellor_name':
            assignment.counsellor_name = value;
            break;
          case 'incharge_name':
            assignment.incharge_name = value;
            break;
          case 'hod_name':
            assignment.hod_name = value;
            break;
        }
      });

      return assignment;
    });

    for (const assignment of assignments) {
      const { error } = await supabase
        .from('counsellor_assignment')
        .upsert(assignment, { onConflict: 'student_id,academic_year,sem' });

      if (error) throw error;
    }

    const { error: logError } = await supabase
      .from('upload_logs')
      .insert({
        academic_year: academicYear,
        upload_type: 'Counsellor Assignment',
        uploaded_by: profile?.id,
        records_count: assignments.length,
        status: 'success'
      });

    if (logError) console.error('Log error:', logError);
  };

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-blue-900">CSV File Format</p>
            <div className="text-sm text-blue-700 mt-2 space-y-1">
              <p><strong>Students CSV:</strong> student_id, reg_no, name, branch, section, batch, admission_year, current_year, current_sem, contact_number, parent_name, parent_contact</p>
              <p><strong>Counsellor Assignments CSV:</strong> student_id, sem, counsellor_name, incharge_name, hod_name</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Upload Data</h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Academic Year
            </label>
            <select
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            >
              <option value="2024-25">2024-25</option>
              <option value="2025-26">2025-26</option>
              <option value="2026-27">2026-27</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload Type
            </label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  value="students"
                  checked={uploadType === 'students'}
                  onChange={(e) => setUploadType(e.target.value as 'students')}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">Student List</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  value="counsellors"
                  checked={uploadType === 'counsellors'}
                  onChange={(e) => setUploadType(e.target.value as 'counsellors')}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">Counsellor Assignments</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              CSV File
            </label>
            <div className="flex items-center justify-center w-full">
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  {uploading ? (
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  ) : (
                    <>
                      <FileSpreadsheet className="w-10 h-10 text-gray-400 mb-2" />
                      <p className="text-sm text-gray-600">Click to upload CSV file</p>
                    </>
                  )}
                </div>
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {result && (
            <div className={`p-4 rounded-lg ${
              result.success
                ? 'bg-green-50 border border-green-200'
                : 'bg-red-50 border border-red-200'
            }`}>
              <div className="flex items-start gap-3">
                {result.success ? (
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
                )}
                <div>
                  <p className={`text-sm font-medium ${
                    result.success ? 'text-green-900' : 'text-red-900'
                  }`}>
                    {result.success ? 'Upload Successful' : 'Upload Failed'}
                  </p>
                  <p className={`text-sm mt-1 ${
                    result.success ? 'text-green-700' : 'text-red-700'
                  }`}>
                    {result.message}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
