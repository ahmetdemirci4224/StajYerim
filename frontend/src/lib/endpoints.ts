import { api } from './api';
import type {
  ApiResult, ApplicationStatus, ChatReply, Invitation, MyPosting, Notification, Posting, PostingApplicant,
  PostingDetail, PostingInput, RecommendedPosting, Skill, StudentApplication, StudentProfile,
  StudentProfileInput, StudentSearchParams, StudentSearchResult,
} from './types';

// Tek yerden tüm backend çağrıları. Başarılı ise data döner, değilse axios hatası fırlatılır.
async function unwrap<T>(p: Promise<{ data: ApiResult<T> }>): Promise<T> {
  const res = await p;
  if (!res.data.isSuccess) throw Object.assign(new Error(res.data.message || 'İşlem başarısız.'), { result: res.data });
  return res.data.data;
}

export const authApi = {
  registerStudent: (b: { fullName: string; email: string; password: string }) =>
    api.post<ApiResult<unknown>>('/auth/register/student', b).then((r) => r.data),
  registerCompany: (b: { companyName: string; email: string; password: string }) =>
    api.post<ApiResult<unknown>>('/auth/register/company', b).then((r) => r.data),
  login: (b: { email: string; password: string }) => unwrap<{ token: string }>(api.post('/auth/login', b)),
  verifyEmail: (b: { email: string; code: string }) =>
    api.post<ApiResult<boolean>>('/auth/verify-email', b).then((r) => r.data),
};

export const postingsApi = {
  all: () => unwrap<Posting[]>(api.get('/jobposting/all')),
  recommended: () => unwrap<RecommendedPosting[]>(api.get('/jobposting/recommended')),
  byId: (id: number | string) => unwrap<PostingDetail>(api.get(`/jobposting/${id}`)),
  mine: () => unwrap<MyPosting[]>(api.get('/jobposting/my-postings')),
  create: (b: PostingInput) => unwrap<{ postingId: number }>(api.post('/jobposting/create', b)),
  update: (id: number, b: PostingInput) => api.put<ApiResult<null>>(`/jobposting/update/${id}`, b).then((r) => r.data),
  close: (id: number) => api.put<ApiResult<null>>(`/jobposting/close/${id}`).then((r) => r.data),
  addSkill: (postingId: number, b: { skillId: number; isMandatory: boolean }) =>
    unwrap<boolean>(api.post(`/company/postings/${postingId}/skills`, b)),
  applicants: (postingId: number) => unwrap<PostingApplicant[]>(api.get(`/company/postings/${postingId}/applicants`)),
};

export const applicationsApi = {
  apply: (b: { postingId: number; coverLetter?: string }) => unwrap<number>(api.post('/application/apply', b)),
  mine: () => unwrap<StudentApplication[]>(api.get('/application/my-applications')),
  setStatus: (id: number, status: ApplicationStatus) => unwrap<boolean>(api.put(`/application/${id}/status`, { status })),
};

export const studentApi = {
  profile: () => unwrap<StudentProfile>(api.get('/student/profile')),
  profileById: (id: number | string) => unwrap<StudentProfile>(api.get(`/student/${id}/profile`)),
  saveProfile: (b: StudentProfileInput) => unwrap<StudentProfile>(api.post('/student/profile', b)),
  addSkill: (b: { skillId: number; proficiencyLevel: number }) => unwrap<boolean>(api.post('/student/skills', b)),
  removeSkill: (skillId: number) => unwrap<boolean>(api.delete(`/student/skills/${skillId}`)),
};

export const skillsApi = {
  all: () => unwrap<Skill[]>(api.get('/skill')),
  create: (b: { name: string; category?: string }) => unwrap<number>(api.post('/skill', b)),
};

export const invitationsApi = {
  searchStudents: (params: StudentSearchParams) =>
    unwrap<StudentSearchResult[]>(api.get('/invitation/search-students', { params })),
  send: (b: { studentId: number; postingId?: number | null; message: string }) =>
    unwrap<number>(api.post('/invitation/send', b)),
  forCompany: () => unwrap<Invitation[]>(api.get('/invitation/company-invitations')),
  forStudent: () => unwrap<Invitation[]>(api.get('/invitation/student-invitations')),
  respond: (id: number, status: 'Accepted' | 'Declined') => unwrap<boolean>(api.put(`/invitation/${id}/respond`, { status })),
};

export const notificationsApi = {
  all: () => unwrap<Notification[]>(api.get('/notification')),
  unreadCount: () => unwrap<number>(api.get('/notification/unread-count')),
  markRead: (id: number) => unwrap<boolean>(api.put(`/notification/${id}/read`)),
};

export const chatbotApi = {
  ask: (userMessage: string) => unwrap<ChatReply>(api.post('/chatbot/advice', { userMessage })),
};
