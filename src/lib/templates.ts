export interface NoteTemplate {
  id: string;
  name: string;
  icon: string;
  description: string;
  defaultTitle: string;
  tags: string[];
  contentJson: string;
}

export const NOTE_TEMPLATES: NoteTemplate[] = [
  {
    id: 'blank',
    name: 'Trang trắng (Blank Note)',
    icon: '📄',
    description: 'Bắt đầu từ một trang ghi chú trống trơn.',
    defaultTitle: 'Untitled Note',
    tags: [],
    contentJson: JSON.stringify({
      type: 'doc',
      content: [{ type: 'paragraph', content: [] }],
    }),
  },
  {
    id: 'adr',
    name: 'Architecture Decision Record (ADR)',
    icon: '🏛️',
    description: 'Ghi lại quyết định kiến trúc, bối cảnh và hệ quả kỹ thuật.',
    defaultTitle: 'ADR-001: Lựa chọn Database cho High-throughput Service',
    tags: ['architecture', 'adr', 'engineering'],
    contentJson: JSON.stringify({
      type: 'doc',
      content: [
        {
          type: 'heading',
          attrs: { level: 1 },
          content: [{ type: 'text', text: 'Bối cảnh & Vấn đề (Context)' }],
        },
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'Mô tả ngắn gọn bối cảnh kỹ thuật, bài toán hiệu năng hoặc yêu cầu nghiệp vụ dẫn đến quyết định này.',
            },
          ],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Quyết định đưa ra (Decision)' }],
        },
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'Chúng tôi quyết định chọn giải pháp X vì các ưu điểm vượt trội về khả năng mở rộng và tính tương thích.',
            },
          ],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Hệ quả & Đánh đổi (Consequences)' }],
        },
        {
          type: 'taskList',
          content: [
            {
              type: 'taskItem',
              attrs: { checked: true },
              content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Tối ưu độ trễ P99 xuống dưới 5ms' }] }],
            },
            {
              type: 'taskItem',
              attrs: { checked: false },
              content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Cần thiết lập cơ chế replication & backup tự động' }] }],
            },
          ],
        },
      ],
    }),
  },
  {
    id: 'bug-investigation',
    name: 'Bug Investigation & RCA',
    icon: '🐛',
    description: 'Phân tích nguyên nhân gốc rễ (Root Cause Analysis) và cách khắc phục sự cố.',
    defaultTitle: 'RCA: Lỗi gián đoạn dịch vụ thanh toán',
    tags: ['bug', 'postmortem', 'rca'],
    contentJson: JSON.stringify({
      type: 'doc',
      content: [
        {
          type: 'heading',
          attrs: { level: 1 },
          content: [{ type: 'text', text: 'Tóm tắt sự cố (Incident Summary)' }],
        },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'Thời gian xảy ra: 2026-08-25 10:15 - 10:45 (30 phút)' }],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Nguyên nhân gốc rễ (Root Cause)' }],
        },
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'Connection pool bị cạn kiệt do truy vấn database bị deadlock khi lưu lượng truy cập tăng đột biến.',
            },
          ],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Giải pháp phòng ngừa (Action Items)' }],
        },
        {
          type: 'taskList',
          content: [
            {
              type: 'taskItem',
              attrs: { checked: false },
              content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Tăng max_connections và tinh chỉnh timeout' }] }],
            },
            {
              type: 'taskItem',
              attrs: { checked: false },
              content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Bổ sung cảnh báo Prometheus khi pool > 80%' }] }],
            },
          ],
        },
      ],
    }),
  },
  {
    id: 'daily-standup',
    name: 'Daily Log & Standup',
    icon: '📅',
    description: 'Ghi nhật ký công việc hàng ngày, tiến độ và những điểm tắc nghẽn.',
    defaultTitle: `Dev Log — ${new Date().toISOString().slice(0, 10)}`,
    tags: ['daily', 'standup', 'journal'],
    contentJson: JSON.stringify({
      type: 'doc',
      content: [
        {
          type: 'heading',
          attrs: { level: 1 },
          content: [{ type: 'text', text: 'Công việc hôm nay (Today)' }],
        },
        {
          type: 'taskList',
          content: [
            {
              type: 'taskItem',
              attrs: { checked: true },
              content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Hoàn thành refactor authentication middleware' }] }],
            },
            {
              type: 'taskItem',
              attrs: { checked: false },
              content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Review Pull Request cho team Backend' }] }],
            },
          ],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Khó khăn / Tắc nghẽn (Blockers)' }],
        },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'Không có blocker nào.' }],
        },
      ],
    }),
  },
  {
    id: 'api-doc',
    name: 'API Specification Doc',
    icon: '📚',
    description: 'Đặc tả kỹ thuật RESTful / GraphQL API endpoint.',
    defaultTitle: 'API: POST /api/v1/auth/register',
    tags: ['api', 'docs', 'backend'],
    contentJson: JSON.stringify({
      type: 'doc',
      content: [
        {
          type: 'heading',
          attrs: { level: 1 },
          content: [{ type: 'text', text: 'Tổng quan Endpoint' }],
        },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'Phương thức: POST | Đường dẫn: /api/v1/auth/register | Quyền: Public' }],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Request Payload' }],
        },
        {
          type: 'codeBlock',
          attrs: { language: 'json' },
          content: [
            {
              type: 'text',
              text: '{\n  "email": "user@example.com",\n  "password": "SecurePassword123!",\n  "fullname": "Alex Nguyen"\n}',
            },
          ],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Response (200 OK)' }],
        },
        {
          type: 'codeBlock',
          attrs: { language: 'json' },
          content: [
            {
              type: 'text',
              text: '{\n  "success": true,\n  "data": {\n    "userId": "usr_991823",\n    "accessToken": "eyJhbGciOi..."\n  }\n}',
            },
          ],
        },
      ],
    }),
  },
];
