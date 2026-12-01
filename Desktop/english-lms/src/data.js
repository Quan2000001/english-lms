export const courses = [
  {
    id: 'g10-u8', grade: 'Grade 10', level: 'B1', title: 'New Ways to Learn',
    subtitle: 'Unit 8 · Global Success', category: 'Vocabulary & Grammar',
    progress: 68, lessons: 8, duration: '3 giờ 20 phút', color: 'blue',
    description: 'Khám phá những phương pháp học tập hiện đại, mở rộng vốn từ và thực hành các cấu trúc tiếng Anh quan trọng.',
    units: [
      { id: 'u8-l1', title: 'Getting started', type: 'Video lesson', duration: '12 phút', done: true },
      { id: 'u8-l2', title: 'Language: Vocabulary', type: 'Vocabulary', duration: '15 phút', done: true },
      { id: 'u8-l3', title: 'Language: Grammar', type: 'Grammar', duration: '18 phút', done: false },
      { id: 'u8-l4', title: 'Reading: Digital learning', type: 'Reading', duration: '20 phút', done: false },
      { id: 'u8-l5', title: 'Listening: Learning online', type: 'Listening', duration: '16 phút', done: false },
      { id: 'u8-l6', title: 'Speaking: How do you learn?', type: 'Speaking', duration: '14 phút', done: false },
      { id: 'u8-l7', title: 'Writing: An email', type: 'Writing', duration: '20 phút', done: false },
      { id: 'u8-l8', title: 'Unit 8 review quiz', type: 'Quiz', duration: '15 phút', done: false },
    ],
  },
  {
    id: 'g9-u7', grade: 'Grade 9', level: 'A2+', title: 'Environmental Protection',
    subtitle: 'Unit 7 · Global Success', category: 'Reading & Listening',
    progress: 35, lessons: 7, duration: '2 giờ 45 phút', color: 'green',
    description: 'Học cách nói về môi trường, các vấn đề sinh thái và hành động bảo vệ hành tinh.',
    units: [
      { id: 'g9-l1', title: 'Vocabulary: Environment', type: 'Vocabulary', duration: '15 phút', done: true },
      { id: 'g9-l2', title: 'Grammar: Conditional sentences', type: 'Grammar', duration: '20 phút', done: false },
      { id: 'g9-l3', title: 'Reading: Green living', type: 'Reading', duration: '18 phút', done: false },
    ],
  },
  {
    id: 'g11-u3', grade: 'Grade 11', level: 'B1+', title: 'Cities of the Future',
    subtitle: 'Unit 3 · Global Success', category: 'Speaking & Writing',
    progress: 12, lessons: 6, duration: '2 giờ 10 phút', color: 'purple',
    description: 'Tìm hiểu thành phố tương lai và luyện diễn đạt ý tưởng về công nghệ, giao thông và môi trường sống.',
    units: [
      { id: 'g11-l1', title: 'Vocabulary: Smart cities', type: 'Vocabulary', duration: '14 phút', done: false },
      { id: 'g11-l2', title: 'Speaking: Future cities', type: 'Speaking', duration: '16 phút', done: false },
    ],
  },
]

export const vocabulary = [
  { word: 'interactive', ipa: '/ˌɪntərˈæktɪv/', type: 'adjective', vi: 'có tính tương tác', example: 'Interactive lessons make learning more engaging.', exampleVi: 'Các bài học tương tác khiến việc học hấp dẫn hơn.' },
  { word: 'effective', ipa: '/ɪˈfektɪv/', type: 'adjective', vi: 'có hiệu quả', example: 'Group work is an effective way to practise English.', exampleVi: 'Làm việc nhóm là một cách hiệu quả để luyện tiếng Anh.' },
  { word: 'application', ipa: '/ˌæplɪˈkeɪʃn/', type: 'noun', vi: 'ứng dụng', example: 'I use a language-learning application every day.', exampleVi: 'Tôi sử dụng một ứng dụng học ngôn ngữ mỗi ngày.' },
]

export const quizQuestions = [
  { question: 'She _____ English online every evening.', options: ['study', 'studies', 'studying', 'studied'], answer: 1, explanation: 'Chủ ngữ “She” ở thì hiện tại đơn nên động từ thêm -s/-es.' },
  { question: 'Which word means “có hiệu quả”?', options: ['interactive', 'convenient', 'effective', 'traditional'], answer: 2, explanation: 'Effective có nghĩa là có hiệu quả.' },
  { question: 'Students can learn _____ using educational apps.', options: ['自主', 'independently', 'independent', 'independence'], answer: 1, explanation: 'Independently là trạng từ, bổ nghĩa cho động từ learn.' },
  { question: 'If I have free time, I _____ English podcasts.', options: ['listen to', 'listened to', 'will listening', 'listening'], answer: 0, explanation: 'Trong câu điều kiện loại 0/diễn tả thói quen, dùng hiện tại đơn ở cả hai mệnh đề.' },
]

export const initialStudents = [
  { id: 1, name: 'Nguyễn Minh Anh', email: 'minhanh@student.demo', grade: 'Grade 10', status: 'Active', progress: 68, score: 86 },
  { id: 2, name: 'Trần Gia Bảo', email: 'giabao@student.demo', grade: 'Grade 9', status: 'Active', progress: 42, score: 78 },
  { id: 3, name: 'Lê Khánh Linh', email: 'khanhlinh@student.demo', grade: 'Grade 11', status: 'Active', progress: 81, score: 92 },
  { id: 4, name: 'Phạm Đức Anh', email: 'ducanh@student.demo', grade: 'Grade 10', status: 'Pending', progress: 15, score: 65 },
]
