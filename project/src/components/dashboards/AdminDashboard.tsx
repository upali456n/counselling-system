import { useState } from 'react';
import DashboardLayout from '../DashboardLayout';
import { Upload, Users, CalendarRange, AlertCircle } from 'lucide-react';
import DataUpload from '../admin/DataUpload';
import YearTransition from '../admin/YearTransition';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'upload' | 'transition'>('upload');

  return (
    <DashboardLayout title="Admin Dashboard">
      <div className="space-y-6">
        <div className="flex gap-4 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('upload')}
            className={`flex items-center gap-2 px-4 py-2 font-medium transition ${
              activeTab === 'upload'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Upload className="w-4 h-4" />
            Data Upload
          </button>
          <button
            onClick={() => setActiveTab('transition')}
            className={`flex items-center gap-2 px-4 py-2 font-medium transition ${
              activeTab === 'transition'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <CalendarRange className="w-4 h-4" />
            Year Transition
          </button>
        </div>

        {activeTab === 'upload' && <DataUpload />}
        {activeTab === 'transition' && <YearTransition />}
      </div>
    </DashboardLayout>
  );
}
