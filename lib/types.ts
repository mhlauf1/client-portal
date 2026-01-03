// Database types for Client Portal
// Based on supabase/migrations/00001_initial_schema.sql

export type ProjectStatus = "not_started" | "in_progress" | "review" | "completed";
export type FileUploader = "freelancer" | "client";
export type StageStatus = "pending" | "in_progress" | "completed";
export type FieldType = "text" | "textarea" | "checkbox" | "select" | "date";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  business_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface Client {
  id: string;
  user_id: string;
  name: string;
  email: string | null;
  company: string | null;
  access_code: string;
  created_at: string;
}

export interface Project {
  id: string;
  client_id: string;
  name: string;
  description: string | null;
  status: ProjectStatus;
  progress: number;
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface Update {
  id: string;
  project_id: string;
  content: string;
  created_at: string;
}

export interface FileRecord {
  id: string;
  project_id: string;
  name: string;
  storage_path: string;
  file_type: string | null;
  file_size: number | null;
  uploaded_by: FileUploader;
  created_at: string;
}

// Stage workflow types
export interface FieldSchemaItem {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: string[]; // For select type
}

export interface StageTemplate {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface StageTemplateStage {
  id: string;
  template_id: string;
  name: string;
  description: string | null;
  position: number;
  field_schema: FieldSchemaItem[];
  created_at: string;
}

export interface ProjectStage {
  id: string;
  project_id: string;
  template_stage_id: string | null;
  name: string;
  description: string | null;
  position: number;
  field_schema: FieldSchemaItem[];
  field_values: Record<string, string | boolean>;
  notes: string | null;
  status: StageStatus;
  visible_to_client: boolean;
  created_at: string;
  updated_at: string;
}

export interface StageFile {
  id: string;
  stage_id: string;
  name: string;
  storage_path: string;
  file_type: string | null;
  file_size: number | null;
  uploaded_by: FileUploader;
  created_at: string;
}

// Extended types with relations
export interface ClientWithProjects extends Client {
  projects: Project[];
}

export interface ProjectWithUpdates extends Project {
  updates: Update[];
}

export interface ProjectWithFiles extends Project {
  files: FileRecord[];
}

export interface ProjectFull extends Project {
  updates: Update[];
  files: FileRecord[];
}

export interface ClientFull extends Client {
  projects: ProjectFull[];
}

// Stage extended types
export interface StageTemplateWithStages extends StageTemplate {
  stages: StageTemplateStage[];
}

export interface ProjectStageWithFiles extends ProjectStage {
  files: StageFile[];
}

export interface ProjectWithStages extends Project {
  stages: ProjectStageWithFiles[];
}

export interface ProjectFullWithStages extends ProjectFull {
  stages: ProjectStageWithFiles[];
}

// Form data types
export interface CreateClientData {
  name: string;
  email?: string;
  company?: string;
}

export interface CreateProjectData {
  client_id: string;
  name: string;
  description?: string;
  due_date?: string;
}

export interface UpdateProjectData {
  name?: string;
  description?: string;
  status?: ProjectStatus;
  progress?: number;
  due_date?: string | null;
}

export interface CreateUpdateData {
  project_id: string;
  content: string;
}

// Stage form data types
export interface CreateStageTemplateData {
  name: string;
  description?: string;
  is_default?: boolean;
}

export interface CreateTemplateStageData {
  template_id: string;
  name: string;
  description?: string;
  position: number;
  field_schema?: FieldSchemaItem[];
}

export interface UpdateProjectStageData {
  field_values?: Record<string, string | boolean>;
  notes?: string;
  status?: StageStatus;
  visible_to_client?: boolean;
}

// Supabase generated types placeholder
// TODO: Replace with generated types from `npx supabase gen types typescript`
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, "created_at" | "updated_at">;
        Update: Partial<Omit<Profile, "id" | "created_at">>;
      };
      clients: {
        Row: Client;
        Insert: Omit<Client, "id" | "access_code" | "created_at">;
        Update: Partial<Omit<Client, "id" | "user_id" | "created_at">>;
      };
      projects: {
        Row: Project;
        Insert: Omit<Project, "id" | "created_at" | "updated_at" | "status" | "progress"> & {
          status?: ProjectStatus;
          progress?: number;
        };
        Update: Partial<Omit<Project, "id" | "client_id" | "created_at">>;
      };
      updates: {
        Row: Update;
        Insert: Omit<Update, "id" | "created_at">;
        Update: Partial<Omit<Update, "id" | "project_id" | "created_at">>;
      };
      files: {
        Row: FileRecord;
        Insert: Omit<FileRecord, "id" | "created_at" | "uploaded_by"> & {
          uploaded_by?: FileUploader;
        };
        Update: Partial<Omit<FileRecord, "id" | "project_id" | "created_at">>;
      };
    };
  };
}
