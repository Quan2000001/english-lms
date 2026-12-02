// timeLimit: số phút (0 = không giới hạn)
export const seedQuizzes = [
  {
    id: 'q-g10-u8', courseId: 'g10-u8', title: 'Unit 8 Review – New Ways to Learn', skill: 'Grammar & Vocabulary', timeLimit: 10,
    questions: [
      { id: 'q1', question: 'She _____ English online every evening.', options: ['study', 'studies', 'studying', 'studied'], answer: 1, explanation: 'Chủ ngữ “She” ở thì hiện tại đơn nên động từ thêm -s/-es.' },
      { id: 'q2', question: 'Which word means “có hiệu quả”?', options: ['interactive', 'convenient', 'effective', 'traditional'], answer: 2, explanation: 'Effective có nghĩa là có hiệu quả.' },
      { id: 'q3', question: 'Students can learn _____ using educational apps.', options: ['independence', 'independently', 'independent', 'dependent'], answer: 1, explanation: 'Independently là trạng từ, bổ nghĩa cho động từ learn.' },
      { id: 'q4', question: 'If I have free time, I _____ English podcasts.', options: ['listen to', 'listened to', 'will listening', 'listening'], answer: 0, explanation: 'Câu điều kiện loại 0 diễn tả thói quen: dùng hiện tại đơn ở cả hai mệnh đề.' },
      { id: 'q5', question: 'The teacher _____ teaches us maths uses many online tools.', options: ['which', 'whose', 'who', 'where'], answer: 2, explanation: '“Who” thay thế cho danh từ chỉ người (the teacher) làm chủ ngữ.' },
      { id: 'q6', question: 'My laptop, _____ I bought last year, is very fast.', options: ['that', 'which', 'who', 'what'], answer: 1, explanation: 'Mệnh đề quan hệ không xác định (có dấu phẩy) không dùng “that”; vật → “which”.' },
      { id: 'q7', question: 'It is hard to _____ when there is a lot of noise.', options: ['concentrate', 'concentration', 'concentrated', 'concentrating'], answer: 0, explanation: 'Sau “to” cần động từ nguyên mẫu: to concentrate.' },
      { id: 'q8', question: 'Online courses have a _____ timetable, so you can study any time.', options: ['strict', 'flexible', 'traditional', 'fixed'], answer: 1, explanation: 'Flexible = linh hoạt, phù hợp nghĩa “học bất cứ lúc nào”.' },
    ],
  },
  {
    id: 'q-g9-u7', courseId: 'g9-u7', title: 'Unit 7 – Environmental Protection', skill: 'Vocabulary & Grammar', timeLimit: 8,
    questions: [
      { id: 'q1', question: 'Air _____ is a big problem in many cities.', options: ['pollute', 'polluted', 'pollution', 'polluting'], answer: 2, explanation: 'Cần danh từ sau “Air”: pollution.' },
      { id: 'q2', question: 'If we _____ paper, we will save trees.', options: ['recycle', 'recycled', 'will recycle', 'recycling'], answer: 0, explanation: 'Câu điều kiện loại 1: mệnh đề If dùng hiện tại đơn.' },
      { id: 'q3', question: 'Pandas are an _____ species.', options: ['endanger', 'endangered', 'endangering', 'danger'], answer: 1, explanation: 'Endangered species = loài có nguy cơ tuyệt chủng.' },
      { id: 'q4', question: '_____ we stop cutting down forests, many animals will lose their homes.', options: ['If', 'Unless', 'When', 'Because'], answer: 1, explanation: 'Unless = If ... not: nếu chúng ta không ngừng chặt rừng.' },
      { id: 'q5', question: 'Forests are the natural _____ of many animals.', options: ['habit', 'habitat', 'house', 'hobby'], answer: 1, explanation: 'Habitat = môi trường sống tự nhiên.' },
    ],
  },
  {
    id: 'q-g11-u3', courseId: 'g11-u3', title: 'Unit 3 – Cities of the Future', skill: 'Vocabulary', timeLimit: 0,
    questions: [
      { id: 'q1', question: 'A _____ city uses resources without harming the environment.', options: ['sustainable', 'crowded', 'polluted', 'noisy'], answer: 0, explanation: 'Sustainable = bền vững.' },
      { id: 'q2', question: 'Roads, bridges and power supplies are part of a city\'s _____.', options: ['culture', 'infrastructure', 'population', 'tradition'], answer: 1, explanation: 'Infrastructure = cơ sở hạ tầng.' },
      { id: 'q3', question: 'Many people _____ to work by metro.', options: ['commute', 'commuter', 'commuting', 'commutes'], answer: 0, explanation: 'Chủ ngữ số nhiều “Many people” → động từ nguyên mẫu commute.' },
      { id: 'q4', question: 'In the future, cars _____ by computers.', options: ['will drive', 'will be driven', 'drive', 'are driving'], answer: 1, explanation: 'Câu bị động thì tương lai đơn: will be + V3.' },
    ],
  },
]
