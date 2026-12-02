// Nội dung chi tiết cho từng bài học. Bài nào chưa có nội dung riêng sẽ dùng mẫu theo loại bài (TYPE_TEMPLATES).

const TYPE_TEMPLATES = {
  'Video lesson': {
    intro: 'Xem video mở đầu để làm quen với chủ đề của Unit, sau đó trả lời các câu hỏi gợi mở.',
    objectives: ['Làm quen với chủ đề và từ vựng chính của bài.', 'Nghe hiểu ý chính của đoạn hội thoại mở đầu.', 'Chuẩn bị cho các bài học kỹ năng tiếp theo.'],
    sections: [{ heading: 'Before you watch – Trước khi xem', body: 'Hãy nghĩ về cách bạn đang học tiếng Anh mỗi ngày. Bạn học ở lớp, qua ứng dụng hay qua phim ảnh?' }],
  },
  Vocabulary: {
    intro: 'Học các từ vựng trọng tâm của bài, luyện phát âm và ghi nhớ qua ví dụ thực tế.',
    objectives: ['Nắm nghĩa và cách phát âm các từ trọng tâm.', 'Đặt câu với từ mới trong ngữ cảnh.', 'Lưu các từ khó vào sổ từ vựng cá nhân.'],
    sections: [{ heading: 'Mẹo ghi nhớ', body: 'Mở tab “Từ vựng”, bấm biểu tượng loa để nghe phát âm, dùng chế độ Flashcard để tự kiểm tra và đánh dấu sao những từ bạn muốn ôn lại.' }],
  },
  Grammar: {
    intro: 'Ôn tập cấu trúc ngữ pháp trọng tâm, xem ví dụ và tự kiểm tra ngay sau bài học.',
    objectives: ['Hiểu cấu trúc và cách dùng.', 'Phân biệt các trường hợp dễ nhầm lẫn.', 'Vận dụng vào bài tập ngắn.'],
    sections: [],
  },
  Reading: {
    intro: 'Đọc hiểu đoạn văn, tìm ý chính và thông tin chi tiết.',
    objectives: ['Đọc lướt (skimming) để tìm ý chính.', 'Đọc kỹ (scanning) để tìm thông tin chi tiết.', 'Đoán nghĩa từ mới qua ngữ cảnh.'],
    sections: [],
  },
  Listening: {
    intro: 'Nghe đoạn hội thoại và hoàn thành các nhiệm vụ nghe hiểu.',
    objectives: ['Nghe lấy ý chính.', 'Nghe lấy thông tin chi tiết (số liệu, tên riêng).', 'Làm quen với ngữ điệu tự nhiên.'],
    sections: [],
  },
  Speaking: {
    intro: 'Luyện nói theo chủ đề với câu hỏi gợi ý, ghi âm và tự đánh giá.',
    objectives: ['Trình bày ý kiến cá nhân rõ ràng.', 'Sử dụng từ nối để câu trả lời mạch lạc.', 'Tự nghe lại và cải thiện phát âm.'],
    sections: [{ heading: 'Cấu trúc câu trả lời gợi ý', body: 'Trả lời trực tiếp → Đưa ra lý do → Nêu ví dụ → Kết luận ngắn.', examples: ['I usually ... because ...', 'For example, ...', 'That\'s why I think ...'] }],
  },
  Writing: {
    intro: 'Luyện viết theo đề bài, chú ý bố cục, từ nối và độ dài yêu cầu.',
    objectives: ['Lập dàn ý trước khi viết.', 'Viết đúng bố cục yêu cầu.', 'Tự kiểm tra lỗi ngữ pháp và chính tả.'],
    sections: [{ heading: 'Checklist trước khi nộp', body: 'Đủ số từ? Có mở bài – thân bài – kết bài? Có dùng từ nối (firstly, moreover, finally)? Đã kiểm tra thì động từ?' }],
  },
  Quiz: {
    intro: 'Bài kiểm tra tổng hợp kiến thức của Unit. Hãy chắc chắn bạn đã hoàn thành các bài học trước.',
    objectives: ['Ôn tập từ vựng và ngữ pháp của Unit.', 'Tự đánh giá mức độ nắm bài.', 'Xem giải thích chi tiết sau khi nộp bài.'],
    sections: [],
  },
}

const LESSON_CONTENT = {
  'u8-l3': {
    intro: 'Mệnh đề quan hệ (relative clauses) giúp bổ sung thông tin cho danh từ đứng trước mà không cần tách thành câu mới.',
    sections: [
      {
        heading: 'Defining relative clauses – Mệnh đề quan hệ xác định',
        body: 'Cung cấp thông tin cần thiết để xác định danh từ. Không dùng dấu phẩy. Dùng who (người), which (vật), that (người/vật).',
        examples: ['The teacher who teaches us English is very friendly.', 'This is the app which I use to learn vocabulary.'],
      },
      {
        heading: 'Non-defining relative clauses – Mệnh đề quan hệ không xác định',
        body: 'Cung cấp thêm thông tin, bỏ đi câu vẫn đủ nghĩa. Luôn có dấu phẩy và KHÔNG dùng that.',
        examples: ['My school, which was built in 1990, has a new computer lab.', 'Ms Lan, who is our form teacher, loves online quizzes.'],
      },
    ],
    check: [
      { q: 'The students ___ attended the online class got a certificate.', options: ['who', 'which', 'whose', 'where'], answer: 0 },
      { q: 'Zoom, ___ is a video-conferencing app, is popular with teachers.', options: ['that', 'which', 'who', 'what'], answer: 1 },
    ],
  },
  'u8-l4': {
    sections: [
      {
        heading: 'Reading passage – Digital learning',
        body: 'Digital learning is becoming more and more popular among teenagers. Students can now watch video lessons, join online classes and do interactive exercises at any time. One of the biggest advantages is flexibility: learners can study at their own pace. However, digital learning also requires self-discipline. Without a teacher in the room, some students find it hard to stay focused. Experts suggest that students should set clear goals, create a study timetable and take short breaks to stay motivated.',
      },
    ],
    check: [
      { q: 'What is one of the biggest advantages of digital learning?', options: ['It is free', 'Flexibility', 'No homework', 'Bigger classes'], answer: 1 },
      { q: 'What do experts suggest?', options: ['Study all night', 'Avoid breaks', 'Set clear goals', 'Stop using apps'], answer: 2 },
    ],
  },
  'u8-l5': {
    sections: [
      {
        heading: 'Transcript (đọc sau khi nghe)',
        body: 'Mai: Hi Nam, do you like learning online?\nNam: Yes, I do. I can review the lessons as many times as I want.\nMai: That\'s true. But I sometimes miss talking to my classmates.\nNam: Me too. That\'s why I join the online discussion forum every evening.',
      },
    ],
    check: [
      { q: 'Why does Nam like learning online?', options: ['He can sleep late', 'He can review lessons many times', 'It is cheaper', 'He has no classmates'], answer: 1 },
      { q: 'What does Nam do every evening?', options: ['Watches films', 'Plays games', 'Joins a discussion forum', 'Goes to the library'], answer: 2 },
    ],
  },
  'u8-l7': {
    sections: [
      {
        heading: 'Email structure – Bố cục một email thân mật',
        body: 'Greeting → Opening (hỏi thăm) → Body (nội dung chính, 2–3 ý) → Closing (lời chào kết) → Signature.',
        examples: ['Dear Linh,', 'How are you? I hope you are doing well.', 'I\'m writing to tell you about ...', 'Write back soon. Best wishes,'],
      },
    ],
  },
  'g9-l2': {
    intro: 'Câu điều kiện loại 1 diễn tả một điều kiện có thể xảy ra ở hiện tại hoặc tương lai và kết quả của nó.',
    sections: [
      {
        heading: 'Conditional type 1',
        body: 'If + S + V (hiện tại đơn), S + will/can/may + V (nguyên mẫu).',
        examples: ['If we recycle more, we will reduce waste.', 'If people plant more trees, the air will be cleaner.'],
      },
      {
        heading: 'Lưu ý',
        body: 'Mệnh đề If có thể đứng sau mệnh đề chính, khi đó không dùng dấu phẩy. “Unless” = “If ... not”.',
        examples: ['We will save energy if we turn off the lights.', 'Unless we act now, the pollution will get worse.'],
      },
    ],
    check: [
      { q: 'If we ___ plastic bags, we will protect the ocean.', options: ['avoid', 'avoided', 'will avoid', 'avoiding'], answer: 0 },
      { q: 'The river ___ cleaner if factories stop dumping waste.', options: ['is', 'was', 'will be', 'would be'], answer: 2 },
    ],
  },
  'g9-l3': {
    sections: [
      {
        heading: 'Reading passage – Green living',
        body: 'Green living means making choices that are good for the environment. Simple actions like using reusable bottles, walking or cycling to school, and saving electricity can make a big difference. Many schools in Viet Nam now organise "Green Sundays" when students collect rubbish and plant trees in their neighbourhood.',
      },
    ],
    check: [
      { q: 'What happens on "Green Sundays"?', options: ['Students go shopping', 'Students collect rubbish and plant trees', 'Schools are closed', 'Students watch films'], answer: 1 },
    ],
  },
}

export function getLessonContent(unit) {
  const template = TYPE_TEMPLATES[unit.type] || TYPE_TEMPLATES.Vocabulary
  const specific = LESSON_CONTENT[unit.id] || {}
  return {
    intro: specific.intro || template.intro,
    objectives: specific.objectives || template.objectives,
    sections: [...(specific.sections || []), ...template.sections],
    check: specific.check || null,
  }
}
