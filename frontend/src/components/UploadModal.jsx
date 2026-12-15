import { useState } from 'react';
import axios from 'axios';
import { X, UploadCloud, FileCheck, AlertCircle } from 'lucide-react';

const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.zip', '.png', '.jpg', '.jpeg'];
const MAX_SIZE_BYTES = 25 * 1024 * 1024;

export default function UploadModal({ isOpen, onClose, courses = [], onResourceAdded }) {
  const [title, setTitle] = useState('');
  const [courseId, setCourseId] = useState('');
  const [resourceType, setResourceType] = useState('PAST_PAPER');
  const [academicYear, setAcademicYear] = useState('2026/2027');
  const [lecturerName, setLecturerName] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

  const activeCourseId = courseId || courses?.[0]?.course_id || '';

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    setError('');
    const selected = e.target.files?.[0];
    if (!selected) return;

    const ext = '.' + selected.name.split('.').pop().toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      setError('Unsupported file format. Allowed: PDF, DOCX, ZIP, PNG, JPG.');
      setFile(null);
      return;
    }

    if (selected.size > MAX_SIZE_BYTES) {
      setError('File exceeds the 25 MB maximum upload limit.');
      setFile(null);
      return;
    }

    setFile(selected);
    if (!title) {
      setTitle(selected.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' '));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a file to upload.');
      return;
    }

    if (!activeCourseId) {
      setError('No course available. Ensure the backend server is running.');
      return;
    }

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append('file', file);
      formData.append('title', title.trim());
      formData.append('course_id', activeCourseId);
      formData.append('resource_type', resourceType);
      formData.append('academic_year', academicYear);
      formData.append('lecturer_name', lecturerName.trim());
      formData.append('description', description.trim());

      const { data } = await axios.post('http://localhost:5000/api/resources', formData);
      onResourceAdded(data);
      setTitle('');
      setDescription('');
      setLecturerName('');
      setFile(null);
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Upload failed. Ensure backend server is running.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Upload Study Resource</h2>
            <p className="text-xs text-slate-500">PDF, DOCX, ZIP, PNG or JPG up to 25 MB</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <label className="block border-2 border-dashed border-slate-300 hover:border-indigo-400 rounded-xl p-5 text-center cursor-pointer transition bg-slate-50/60">
            <input
              type="file"
              className="hidden"
              onChange={handleFileChange}
              accept=".pdf,.docx,.zip,.png,.jpg,.jpeg"
            />
            {file ? (
              <div className="flex items-center justify-center gap-2 text-emerald-700 font-medium text-sm">
                <FileCheck className="w-5 h-5" />
                <span className="truncate max-w-xs">{file.name}</span>
                <span className="text-xs text-slate-500">
                  ({(file.size / (1024 * 1024)).toFixed(2)} MB)
                </span>
              </div>
            ) : (
              <div className="space-y-1">
                <UploadCloud className="w-7 h-7 text-slate-400 mx-auto" />
                <p className="text-sm font-medium text-slate-700">Click to select a file</p>
                <p className="text-xs text-slate-400">
                  Past papers, lab reports, simulation archives, or notes
                </p>
              </div>
            )}
          </label>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Resource Title *</label>
            <input
              type="text"
              required
              placeholder="e.g., ETI 3210 Main Exam Paper 2025/2026"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Course Code *</label>
              <select
                value={activeCourseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {courses.map((c) => (
                  <option key={c.course_id} value={c.course_id}>
                    {c.course_code} — {c.course_title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Resource Type *</label>
              <select
                value={resourceType}
                onChange={(e) => setResourceType(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="PAST_PAPER">Past Paper</option>
                <option value="LAB_REPORT">Lab Report</option>
                <option value="NOTES">Lecture Notes</option>
                <option value="MARKING_SCHEME">Marking Scheme</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Academic Year *</label>
              <select
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="2026/2027">2026/2027</option>
                <option value="2025/2026">2025/2026</option>
                <option value="2024/2025">2024/2025</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Lecturer Name (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g., Dr. M. Kamau"
                value={lecturerName}
                onChange={(e) => setLecturerName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Brief Description (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="Topics covered, lab apparatus, or notes on solutions..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading}
              className="px-5 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-lg cursor-pointer"
            >
              {uploading ? 'Uploading...' : 'Submit Resource'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}