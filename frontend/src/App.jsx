import { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Upload, FolderArchive, Filter, RotateCcw } from 'lucide-react';
import ResourceCard from './components/ResourceCard';
import UploadModal from './components/UploadModal';

const API_BASE = 'http://localhost:5000/api';

export default function App() {
  const [resources, setResources] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [upvotedIds, setUpvotedIds] = useState(new Set());
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedYear, setSelectedYear] = useState('ALL');
  const [selectedType, setSelectedType] = useState('ALL');
  const [selectedAcademicYear, setSelectedAcademicYear] = useState('ALL');
  const [sortBy, setSortBy] = useState('UPVOTES');

  useEffect(() => {
    let ignore = false;

    axios
      .get(`${API_BASE}/meta`)
      .then(({ data }) => {
        if (!ignore) {
          setDepartments(data.departments || []);
          setCourses(data.courses || []);
        }
      })
      .catch(() => {});

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    let ignore = false;

    axios
      .get(`${API_BASE}/resources`, {
        params: {
          q: searchQuery,
          dept: selectedDept,
          year: selectedYear,
          type: selectedType,
          academic_year: selectedAcademicYear,
          sort: sortBy,
        },
      })
      .then(({ data }) => {
        if (!ignore) {
          setResources(data || []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [searchQuery, selectedDept, selectedYear, selectedType, selectedAcademicYear, sortBy]);

  const handleUpvote = async (resourceId) => {
    const alreadyUpvoted = upvotedIds.has(resourceId);
    const nextSet = new Set(upvotedIds);
    if (alreadyUpvoted) nextSet.delete(resourceId);
    else nextSet.add(resourceId);
    setUpvotedIds(nextSet);

    const { data } = await axios.post(`${API_BASE}/resources/${resourceId}/upvote`, {
      delta: alreadyUpvoted ? -1 : 1,
    });

    setResources((prev) => prev.map((r) => (r.resource_id === resourceId ? data : r)));
  };

  const resetFilters = () => {
    setLoading(true);
    setSearchQuery('');
    setSelectedDept('ALL');
    setSelectedYear('ALL');
    setSelectedType('ALL');
    setSelectedAcademicYear('ALL');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-indigo-600 text-white">
              <FolderArchive className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold leading-none">Student Repository</h1>
              <span className="text-[11px] text-slate-500">
                Past Papers • Lab Reports • Study Vault
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsUploadOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            Upload Resource
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
        <aside className="lg:col-span-1 space-y-5 bg-white p-5 rounded-xl border border-slate-200 h-fit">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold flex items-center gap-1.5 text-slate-800">
              <Filter className="w-4 h-4 text-indigo-600" />
              Filter Vault
            </h2>
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs text-slate-500 hover:text-indigo-600 inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Department</label>
            <select
              value={selectedDept}
              onChange={(e) => {
                setLoading(true);
                setSelectedDept(e.target.value);
              }}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="ALL">All Departments</option>
              {departments.map((d) => (
                <option key={d.dept_id} value={d.dept_code}>
                  {d.dept_code} — {d.dept_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Year of Study</label>
            <div className="grid grid-cols-3 gap-1.5">
              {['ALL', '1', '2', '3', '4', '5'].map((yr) => (
                <button
                  type="button"
                  key={yr}
                  onClick={() => {
                    setLoading(true);
                    setSelectedYear(yr);
                  }}
                  className={`py-1.5 text-xs font-medium rounded-lg border transition cursor-pointer ${
                    selectedYear === yr
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {yr === 'ALL' ? 'All' : `Year ${yr}`}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Resource Type</label>
            <select
              value={selectedType}
              onChange={(e) => {
                setLoading(true);
                setSelectedType(e.target.value);
              }}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="ALL">All Resource Types</option>
              <option value="PAST_PAPER">Past Papers</option>
              <option value="LAB_REPORT">Lab Reports</option>
              <option value="NOTES">Lecture Notes</option>
              <option value="MARKING_SCHEME">Marking Schemes</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Academic Year</label>
            <select
              value={selectedAcademicYear}
              onChange={(e) => {
                setLoading(true);
                setSelectedAcademicYear(e.target.value);
              }}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="ALL">Any Academic Year</option>
              <option value="2026/2027">2026/2027</option>
              <option value="2025/2026">2025/2026</option>
              <option value="2024/2025">2024/2025</option>
            </select>
          </div>
        </aside>

        <section className="lg:col-span-3 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by course code (e.g., ETI 3210), exam title, VHDL, or lecturer..."
                value={searchQuery}
                onChange={(e) => {
                  setLoading(true);
                  setSearchQuery(e.target.value);
                }}
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => {
                setLoading(true);
                setSortBy(e.target.value);
              }}
              className="px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="UPVOTES">Sort: Most Upvoted</option>
              <option value="NEWEST">Sort: Newest First</option>
              <option value="DOWNLOADS">Sort: Most Downloaded</option>
            </select>
          </div>

          <div className="text-xs text-slate-500">
            Showing <span className="font-semibold text-slate-800">{resources.length}</span> resources
          </div>

          {loading ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
              Loading vault resources...
            </div>
          ) : resources.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-800">No matching resources found</p>
              <p className="text-xs text-slate-500">Try clearing a filter or upload the missing paper.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5">
              {resources.map((resource) => (
                <ResourceCard
                  key={resource.resource_id}
                  resource={resource}
                  hasUpvoted={upvotedIds.has(resource.resource_id)}
                  onUpvote={handleUpvote}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        courses={courses}
        onResourceAdded={(newItem) => setResources((prev) => [newItem, ...prev])}
      />
    </div>
  );
}