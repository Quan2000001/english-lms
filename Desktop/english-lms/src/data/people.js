import { addDays } from '../lib/format'

const daysAgo = (n) => addDays(new Date(), -n).toISOString()

export const DEMO_PASSWORD = '123456'
export const ADMIN_ACCOUNT = { name: 'Quản trị viên', email: 'admin@englishhub.demo', role: 'admin', grade: 'Administrator' }
export const DEMO_STUDENT_EMAIL = 'minhanh@student.demo'

export const STUDENT_STATUSES = { Active: 'Hoạt động', Pending: 'Chờ kích hoạt', Suspended: 'Tạm khóa' }

export const seedStudents = [
  { id: 1, name: 'Nguyễn Minh Anh', email: 'minhanh@student.demo', grade: 'Grade 10', status: 'Active', progress: 30, score: 86, joinedAt: daysAgo(60), lastActive: daysAgo(0) },
  { id: 2, name: 'Trần Gia Bảo', email: 'giabao@student.demo', grade: 'Grade 9', status: 'Active', progress: 42, score: 78, joinedAt: daysAgo(55), lastActive: daysAgo(1) },
  { id: 3, name: 'Lê Khánh Linh', email: 'khanhlinh@student.demo', grade: 'Grade 11', status: 'Active', progress: 81, score: 92, joinedAt: daysAgo(50), lastActive: daysAgo(0) },
  { id: 4, name: 'Phạm Đức Anh', email: 'ducanh@student.demo', grade: 'Grade 10', status: 'Pending', progress: 15, score: 65, joinedAt: daysAgo(3), lastActive: daysAgo(3) },
  { id: 5, name: 'Hoàng Thu Hà', email: 'thuha@student.demo', grade: 'Grade 12', status: 'Active', progress: 90, score: 95, joinedAt: daysAgo(120), lastActive: daysAgo(2) },
  { id: 6, name: 'Vũ Quốc Huy', email: 'quochuy@student.demo', grade: 'Grade 9', status: 'Active', progress: 56, score: 74, joinedAt: daysAgo(40), lastActive: daysAgo(5) },
  { id: 7, name: 'Đặng Ngọc Mai', email: 'ngocmai@student.demo', grade: 'Grade 8', status: 'Active', progress: 63, score: 88, joinedAt: daysAgo(35), lastActive: daysAgo(1) },
  { id: 8, name: 'Bùi Thanh Tùng', email: 'thanhtung@student.demo', grade: 'Grade 11', status: 'Suspended', progress: 22, score: 58, joinedAt: daysAgo(90), lastActive: daysAgo(30) },
  { id: 9, name: 'Ngô Bảo Châu', email: 'baochau@student.demo', grade: 'Grade 12', status: 'Active', progress: 74, score: 83, joinedAt: daysAgo(70), lastActive: daysAgo(0) },
  { id: 10, name: 'Đỗ Hải Yến', email: 'haiyen@student.demo', grade: 'Grade 10', status: 'Active', progress: 48, score: 80, joinedAt: daysAgo(25), lastActive: daysAgo(2) },
  { id: 11, name: 'Phan Minh Khang', email: 'minhkhang@student.demo', grade: 'Grade 7', status: 'Pending', progress: 0, score: 0, joinedAt: daysAgo(1), lastActive: daysAgo(1) },
  { id: 12, name: 'Trịnh Thảo Vy', email: 'thaovy@student.demo', grade: 'Grade 9', status: 'Active', progress: 37, score: 71, joinedAt: daysAgo(15), lastActive: daysAgo(4) },
]

// Bài tập: hạn nộp tính tương đối theo ngày hiện tại để dữ liệu demo luôn "mới".
export const seedAssignments = [
  { id: 'a1', title: 'Vocabulary practice – Unit 8', courseId: 'g10-u8', type: 'Vocabulary', dueInDays: 3, lessonId: 'u8-l2', description: 'Ôn tập toàn bộ từ vựng Unit 8 và hoàn thành bài học từ vựng.' },
  { id: 'a2', title: 'Grammar – Relative clauses', courseId: 'g10-u8', type: 'Grammar', dueInDays: 5, lessonId: 'u8-l3', description: 'Hoàn thành bài ngữ pháp và phần tự kiểm tra.' },
  { id: 'a3', title: 'Unit 8 review quiz', courseId: 'g10-u8', type: 'Quiz', dueInDays: 8, quizId: 'q-g10-u8', description: 'Đạt tối thiểu 70% để hoàn thành.' },
  { id: 'a4', title: 'Listening task – Online learning', courseId: 'g10-u8', type: 'Listening', dueInDays: -1, lessonId: 'u8-l5', description: 'Nghe và trả lời câu hỏi.' },
  { id: 'a5', title: 'Unit 7 quiz – Environment', courseId: 'g9-u7', type: 'Quiz', dueInDays: 12, quizId: 'q-g9-u7', description: 'Bài kiểm tra 5 câu, 8 phút.' },
]

export const seedNotifications = {
  student: [
    { id: 'n1', title: 'Bài tập mới: Unit 8 review quiz', body: 'Giáo viên vừa giao bài kiểm tra Unit 8.', ago: '2 giờ trước', to: '/assignments' },
    { id: 'n2', title: 'Bạn đã duy trì chuỗi học tập!', body: 'Tiếp tục học hôm nay để giữ chuỗi ngày học.', ago: 'Hôm nay', to: '/progress' },
    { id: 'n3', title: 'Khóa học mới: Cities of the Future', body: 'Khóa học Grade 11 đã được mở.', ago: 'Hôm qua', to: '/courses/g11-u3' },
  ],
  admin: [
    { id: 'm1', title: '2 tài khoản chờ kích hoạt', body: 'Có học sinh mới đăng ký đang chờ duyệt.', ago: '1 giờ trước', to: '/admin/students' },
    { id: 'm2', title: 'Khóa học nháp chưa xuất bản', body: '“Our Customs and Traditions” vẫn ở trạng thái nháp.', ago: 'Hôm nay', to: '/admin/courses' },
  ],
}

export const defaultSettings = {
  siteName: 'EnglishHub',
  language: 'vi',
  passMark: 70,
  defaultDailyGoal: 15,
  allowRetake: true,
  showExplanations: true,
}
