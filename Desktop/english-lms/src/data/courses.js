// Seed data cho khóa học. Mỗi bài học (unit) có `minutes` dạng số để tính toán thời lượng/tiến độ.
const lesson = (id, title, type, minutes, extra = {}) => ({ id, title, type, minutes, ...extra })

export const LESSON_TYPES = ['Video lesson', 'Vocabulary', 'Grammar', 'Reading', 'Listening', 'Speaking', 'Writing', 'Quiz']
export const GRADES = ['Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12']
export const LEVELS = ['A1', 'A2', 'A2+', 'B1', 'B1+', 'B2']
export const COURSE_COLORS = ['blue', 'green', 'purple', 'orange']

export const seedCourses = [
  {
    id: 'g10-u8', grade: 'Grade 10', level: 'B1', title: 'New Ways to Learn',
    subtitle: 'Unit 8 · Global Success', category: 'Vocabulary & Grammar', color: 'blue', status: 'Published',
    description: 'Khám phá những phương pháp học tập hiện đại, mở rộng vốn từ và thực hành các cấu trúc tiếng Anh quan trọng.',
    units: [
      lesson('u8-l1', 'Getting started', 'Video lesson', 12),
      lesson('u8-l2', 'Language: Vocabulary', 'Vocabulary', 15),
      lesson('u8-l3', 'Language: Grammar', 'Grammar', 18),
      lesson('u8-l4', 'Reading: Digital learning', 'Reading', 20),
      lesson('u8-l5', 'Listening: Learning online', 'Listening', 16),
      lesson('u8-l6', 'Speaking: How do you learn?', 'Speaking', 14, {
        prompt: 'How do you usually learn new English words?',
        hint: 'I usually learn new words by ... because ...',
      }),
      lesson('u8-l7', 'Writing: An email', 'Writing', 20, {
        prompt: 'Write an email (100–120 words) to a friend about an online course you have taken.',
      }),
      lesson('u8-l8', 'Unit 8 review quiz', 'Quiz', 15, { quizId: 'q-g10-u8' }),
    ],
  },
  {
    id: 'g9-u7', grade: 'Grade 9', level: 'A2+', title: 'Environmental Protection',
    subtitle: 'Unit 7 · Global Success', category: 'Reading & Listening', color: 'green', status: 'Published',
    description: 'Học cách nói về môi trường, các vấn đề sinh thái và hành động bảo vệ hành tinh.',
    units: [
      lesson('g9-l1', 'Vocabulary: Environment', 'Vocabulary', 15),
      lesson('g9-l2', 'Grammar: Conditional sentences', 'Grammar', 20),
      lesson('g9-l3', 'Reading: Green living', 'Reading', 18),
      lesson('g9-l4', 'Speaking: Saving the planet', 'Speaking', 15, {
        prompt: 'What can students do to protect the environment at school?',
        hint: 'Students can ... For example, ... This helps ...',
      }),
      lesson('g9-l5', 'Unit 7 quiz', 'Quiz', 12, { quizId: 'q-g9-u7' }),
    ],
  },
  {
    id: 'g11-u3', grade: 'Grade 11', level: 'B1+', title: 'Cities of the Future',
    subtitle: 'Unit 3 · Global Success', category: 'Speaking & Writing', color: 'purple', status: 'Published',
    description: 'Tìm hiểu thành phố tương lai và luyện diễn đạt ý tưởng về công nghệ, giao thông và môi trường sống.',
    units: [
      lesson('g11-l1', 'Vocabulary: Smart cities', 'Vocabulary', 14),
      lesson('g11-l2', 'Speaking: Future cities', 'Speaking', 16, {
        prompt: 'Describe the city you would like to live in 30 years from now.',
        hint: 'In the future, I would like to live in a city where ...',
      }),
      lesson('g11-l3', 'Writing: My dream city', 'Writing', 20, {
        prompt: 'Write a paragraph (120–150 words) about the features of a smart city.',
      }),
      lesson('g11-l4', 'Unit 3 quiz', 'Quiz', 12, { quizId: 'q-g11-u3' }),
    ],
  },
  {
    id: 'g8-u5', grade: 'Grade 8', level: 'A2', title: 'Our Customs and Traditions',
    subtitle: 'Unit 5 · Global Success', category: 'Culture & Communication', color: 'orange', status: 'Draft',
    description: 'Tìm hiểu phong tục, truyền thống Việt Nam và thế giới; luyện cách dùng should/shouldn\'t.',
    units: [
      lesson('g8-l1', 'Vocabulary: Customs', 'Vocabulary', 12),
      lesson('g8-l2', 'Grammar: should / shouldn\'t', 'Grammar', 15),
    ],
  },
]
