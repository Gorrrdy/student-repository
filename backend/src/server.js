import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Serve uploaded files statically so Download / Preview works immediately
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
app.use('/uploads', express.static(uploadsDir));

// Multer config: max 25 MB, allowed extensions (US-03)
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const safeName = `${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`;
    cb(null, safeName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['.pdf', '.docx', '.zip', '.png', '.jpg', '.jpeg'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowed.includes(ext)) {
      return cb(new Error('Unsupported format. Use PDF, DOCX, ZIP, PNG, or JPG.'));
    }
    cb(null, true);
  },
});

// In-Memory Data Store matching our 3NF MySQL Schema (swap to MySQL later)
export const departments = [
  { dept_id: 1, dept_code: 'EEE', dept_name: 'Electrical & Electronic Engineering' },
  { dept_id: 2, dept_code: 'TIE', dept_name: 'Telecommunication & Information Engineering' },
  { dept_id: 3, dept_code: 'CS', dept_name: 'Computer Science & IT' },
];

export const courses = [
  { course_id: 101, dept_id: 2, course_code: 'ETI 3210', course_title: 'Introduction to Software Engineering', year_of_study: 3, semester: 2 },
  { course_id: 102, dept_id: 2, course_code: 'ETI 3104', course_title: 'Digital Logic Design & VHDL', year_of_study: 3, semester: 1 },
  { course_id: 103, dept_id: 1, course_code: 'EEE 3102', course_title: 'Analogue Electronics II', year_of_study: 3, semester: 1 },
  { course_id: 104, dept_id: 2, course_code: 'ETI 2205', course_title: 'Microcontrollers & Embedded Systems', year_of_study: 2, semester: 2 },
  { course_id: 105, dept_id: 3, course_code: 'ICS 2301', course_title: 'Database Systems & Normalization', year_of_study: 2, semester: 2 },
];

let resources = [
  {
    resource_id: 1,
    course_id: 101,
    course_code: 'ETI 3210',
    course_title: 'Introduction to Software Engineering',
    dept_code: 'TIE',
    year_of_study: 3,
    semester: 2,
    title: 'ETI 3210 End of Semester Main Exam (2025/2026)',
    description: 'Covers Scrum artifacts, Taiga user stories, UML sequence diagrams, and software testing.',
    resource_type: 'PAST_PAPER',
    academic_year: '2025/2026',
    lecturer_name: 'Dr. M. Kamau',
    file_url: null,
    original_filename: 'ETI_3210_Main_Exam_2025.pdf',
    file_size_bytes: 1482900,
    status: 'APPROVED',
    is_verified: true,
    upvote_count: 34,
    download_count: 112,
    created_at: '2026-11-23T10:15:00Z',
  },
  {
    resource_id: 2,
    course_id: 102,
    course_code: 'ETI 3104',
    course_title: 'Digital Logic Design & VHDL',
    dept_code: 'TIE',
    year_of_study: 3,
    semester: 1,
    title: 'Lab 4: 4-Bit Structural Full Adder & Delay Testbench Report',
    description: 'Complete Active-HDL VHDL source code, port-mapping diagrams, and propagation delay waveforms.',
    resource_type: 'LAB_REPORT',
    academic_year: '2026/2027',
    lecturer_name: 'Eng. P. Njoroge',
    file_url: null,
    original_filename: 'Lab4_4Bit_Adder_VHDL_Report.zip',
    file_size_bytes: 3250400,
    status: 'APPROVED',
    is_verified: true,
    upvote_count: 27,
    download_count: 89,
    created_at: '2026-12-13T14:30:00Z',
  },
];

// GET /api/meta -> Departments & Courses for dropdowns
app.get('/api/meta', (_req, res) => {
  res.json({ departments, courses });
});

// GET /api/resources -> Multi-faceted search & filter (US-05)
app.get('/api/resources', (req, res) => {
  const { q = '', dept = 'ALL', year = 'ALL', type = 'ALL', academic_year = 'ALL', sort = 'UPVOTES' } = req.query;
  const query = q.trim().toLowerCase();

  const results = resources
    .filter((item) => {
      const matchesQuery =
        !query ||
        item.course_code.toLowerCase().includes(query) ||
        item.title.toLowerCase().includes(query) ||
        (item.description && item.description.toLowerCase().includes(query)) ||
        (item.lecturer_name && item.lecturer_name.toLowerCase().includes(query));

      const matchesDept = dept === 'ALL' || item.dept_code === dept;
      const matchesYear = year === 'ALL' || item.year_of_study === Number(year);
      const matchesType = type === 'ALL' || item.resource_type === type;
      const matchesAcad = academic_year === 'ALL' || item.academic_year === academic_year;

      return matchesQuery && matchesDept && matchesYear && matchesType && matchesAcad;
    })
    .sort((a, b) => {
      if (sort === 'UPVOTES') return b.upvote_count - a.upvote_count;
      if (sort === 'DOWNLOADS') return b.download_count - a.download_count;
      return new Date(b.created_at) - new Date(a.created_at);
    });

  res.json(results);
});

// POST /api/resources -> Single file upload with metadata (US-03)
app.post('/api/resources', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'File is required.' });

  const { title, course_id, resource_type, academic_year, lecturer_name, description } = req.body;
  const course = courses.find((c) => c.course_id === Number(course_id));
  if (!course) return res.status(400).json({ error: 'Invalid course selected.' });

  const dept = departments.find((d) => d.dept_id === course.dept_id);

  const newResource = {
    resource_id: resources.length + 1,
    course_id: course.course_id,
    course_code: course.course_code,
    course_title: course.course_title,
    dept_code: dept.dept_code,
    year_of_study: course.year_of_study,
    semester: course.semester,
    title: title?.trim() || req.file.originalname,
    description: description?.trim() || '',
    resource_type,
    academic_year,
    lecturer_name: lecturer_name?.trim() || null,
    file_url: `http://localhost:${PORT}/uploads/${req.file.filename}`,
    original_filename: req.file.originalname,
    file_size_bytes: req.file.size,
    status: 'APPROVED',
    is_verified: false,
    upvote_count: 1,
    download_count: 0,
    created_at: new Date().toISOString(),
  };

  resources = [newResource, ...resources];
  res.status(201).json(newResource);
});

// POST /api/resources/:id/upvote -> Toggle upvote (US-08)
app.post('/api/resources/:id/upvote', (req, res) => {
  const id = Number(req.params.id);
  const delta = req.body.delta === -1 ? -1 : 1;
  resources = resources.map((r) =>
    r.resource_id === id ? { ...r, upvote_count: Math.max(0, r.upvote_count + delta) } : r
  );
  const updated = resources.find((r) => r.resource_id === id);
  res.json(updated);
});

app.listen(PORT, () => {
  console.log(`Student Repository API running at http://localhost:${PORT}`);
});