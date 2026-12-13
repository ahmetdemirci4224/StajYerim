// Backend sözleşmesiyle birebir (camelCase). Backend değişirse burası değişir.

export type Role = 'Student' | 'Company';
export type WorkModel = 'Remote' | 'Hybrid' | 'On-Site';
export type ApplicationStatus = 'Pending' | 'InReview' | 'Accepted' | 'Rejected';
export type InvitationStatus = 'Pending' | 'Accepted' | 'Declined';

export interface ApiResult<T> {
  isSuccess: boolean;
  message?: string;
  errors?: string[];
  data: T;
}

export interface Posting {
  id: number;
  title: string;
  description: string;
  location: string | null;
  workModel: WorkModel | null;
  status: string;
  company: string;
  skills: string[];
}

export interface RecommendedPosting extends Posting {
  matchScore: number;
}

export interface PostingDetail extends Posting {
  expiresAt: string | null;
  hasApplied: boolean;
}

export interface MyPostingApplicant {
  applicationId: number;
  studentId: number;
  studentName: string;
  status: ApplicationStatus;
  appliedAt: string;
}

export interface MyPosting {
  id: number;
  title: string;
  description: string;
  location: string | null;
  workModel: WorkModel | null;
  status: string;
  createdAt: string;
  applicantCount: number;
  applicants: MyPostingApplicant[];
}

export interface PostingInput {
  title: string;
  description: string;
  location?: string;
  workModel?: WorkModel;
  expiresAt?: string | null;
}

export interface ApplicantSkill {
  skillName: string;
  proficiencyLevel: number;
}

export interface PostingApplicant {
  applicationId: number;
  studentId: number;
  studentFullName: string;
  university: string;
  department: string;
  gpa: number | null;
  coverLetter: string | null;
  applicationStatus: ApplicationStatus;
  appliedAt: string;
  matchScore: number;
  skills: ApplicantSkill[];
}

export interface StudentApplication {
  applicationId: number;
  postingId: number;
  companyName: string;
  postingTitle: string;
  status: ApplicationStatus;
  appliedAt: string;
}

export interface StudentSkill {
  skillId: number;
  skillName: string;
  proficiencyLevel: number;
}

export interface StudentProfile {
  fullName: string;
  email: string;
  university: string;
  department: string;
  graduationYear: number | null;
  gpa: number | null;
  bio: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  preferredLocation: string | null;
  preferredWorkModel: string | null;
  interestedRoles: string | null;
  skills: StudentSkill[];
}

export type StudentProfileInput = Omit<StudentProfile, 'fullName' | 'email' | 'skills'>;

export interface Skill {
  id: number;
  name: string;
  category: string | null;
}

export interface StudentSearchParams {
  department?: string;
  skillId?: number;
  minGpa?: number;
  postingId?: number;
}

export interface StudentSearchResult {
  studentId: number;
  fullName: string;
  university: string;
  department: string;
  gpa: number | null;
  bio: string | null;
  matchScore: number;
  skills: StudentSkill[];
}

export interface Invitation {
  invitationId: number;
  companyName: string;
  studentName: string;
  postingTitle: string | null;
  message: string;
  status: InvitationStatus;
  sentAt: string;
}

export interface Notification {
  id: number;
  title: string;
  message: string;
  isRead: boolean;
  type: 'Invitation' | 'Application' | null;
  relatedEntityId: number | null;
  createdAt: string;
}

export interface ChatMatch {
  id: string;
  title: string;
  subtitle: string;
  type: 'Posting' | 'Student';
}

export interface ChatReply {
  assistantReply: string;
  matches?: ChatMatch[] | null;
}
