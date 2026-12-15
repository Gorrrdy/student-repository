import { FileText, CheckCircle2, ArrowBigUp, Download, Calendar, User } from 'lucide-react';

const TYPE_STYLES = {
  PAST_PAPER: 'bg-blue-50 text-blue-700 border-blue-200',
  LAB_REPORT: 'bg-purple-50 text-purple-700 border-purple-200',
  NOTES: 'bg-amber-50 text-amber-700 border-amber-200',
  MARKING_SCHEME: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

const TYPE_LABELS = {
  PAST_PAPER: 'Past Paper',
  LAB_REPORT: 'Lab Report',
  NOTES: 'Lecture Notes',
  MARKING_SCHEME: 'Marking Scheme',
};

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  const mb = bytes / (1024 * 1024);
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${(bytes / 1024).toFixed(0)} KB`;
}

export default function ResourceCard({ resource, onUpvote, hasUpvoted }) {
  const handleDownload = () => {
    if (resource.file_url) {
      window.open(resource.file_url, '_blank');
    } else {
      alert(`Seeded demo file: ${resource.original_filename}. Upload a real file to test live file downloads.`);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 hover:border-slate-300 hover:shadow-sm transition flex flex-col justify-between gap-4">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold px-2.5 py-1 rounded bg-slate-900 text-white">
              {resource.course_code}
            </span>
            <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${TYPE_STYLES[resource.resource_type]}`}>
              {TYPE_LABELS[resource.resource_type]}
            </span>
            <span className="text-xs text-slate-500">
              Year {resource.year_of_study} • Sem {resource.semester}
            </span>
          </div>

          {resource.is_verified && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Verified
            </span>
          )}
        </div>

        <h3 className="text-base font-semibold text-slate-900 leading-snug">{resource.title}</h3>
        {resource.description && (
          <p className="text-sm text-slate-600 mt-1 line-clamp-2">{resource.description}</p>
        )}
      </div>

      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            {resource.academic_year}
          </span>
          {resource.lecturer_name && (
            <span className="inline-flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-slate-400" />
              {resource.lecturer_name}
            </span>
          )}
          <span className="inline-flex items-center gap-1 font-mono">
            <FileText className="w-3.5 h-3.5 text-slate-400" />
            {formatBytes(resource.file_size_bytes)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onUpvote(resource.resource_id)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border font-medium transition cursor-pointer ${
              hasUpvoted
                ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <ArrowBigUp className={`w-4 h-4 ${hasUpvoted ? 'fill-indigo-600 text-indigo-600' : ''}`} />
            {resource.upvote_count}
          </button>

          <button
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white font-medium hover:bg-slate-800 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download
          </button>
        </div>
      </div>
    </div>
  );
}