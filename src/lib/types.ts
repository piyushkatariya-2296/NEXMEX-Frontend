export interface User {
  id: number;
  name: string;
  email: string;
  role: 'employee' | 'department_head' | 'asset_manager' | 'admin';
  department_id: number | null;
  status: 'Active' | 'Inactive';
}

export interface Department {
  id: number;
  name: string;
  head_user_id: number | null;
  head_name: string | null;
  parent_department_id: number | null;
  parent_name: string | null;
  status: 'Active' | 'Inactive';
}

export interface CategoryField {
  name: string;
  type: 'text' | 'number' | 'boolean';
  required: boolean;
}

export interface AssetCategory {
  id: number;
  name: string;
  custom_fields: CategoryField[];
}

export interface Asset {
  id: number;
  asset_tag: string;
  name: string;
  category_id: number;
  category_name?: string;
  serial_number: string;
  acquisition_date: string;
  acquisition_cost: number;
  condition: 'Excellent' | 'Good' | 'Fair' | 'Poor';
  location: string;
  status: 'Available' | 'Allocated' | 'Reserved' | 'Under Maintenance' | 'Lost' | 'Retired' | 'Disposed';
  is_bookable: boolean;
  photo_url: string | null;
  qr_code: string | null;
  warranty_end?: string | null;
  health_score?: number;
  manufacturer?: string | null;
  vendor?: string | null;
  service_provider?: string | null;
  amc_details?: string | null;
}

export interface Allocation {
  id: number;
  asset_id: number;
  asset_tag: string | null;
  asset_name: string | null;
  employee_id: number | null;
  employee_name: string | null;
  department_id: number | null;
  department_name: string | null;
  allocated_at: string;
  expected_return_date: string | null;
  returned_at: string | null;
  condition_notes: string | null;
  status: 'Active' | 'Returned' | 'Transferred';
}

export interface TransferRequest {
  id: number;
  asset_id: number;
  asset_tag: string | null;
  asset_name: string | null;
  from_user_id: number;
  from_user_name: string | null;
  to_user_id: number;
  to_user_name: string | null;
  reason: string;
  status: 'Requested' | 'Approved' | 'Rejected';
  approved_by: number | null;
}

export interface Booking {
  id: number;
  resource_id: number;
  resource_name: string | null;
  resource_tag: string | null;
  booked_by: number;
  booked_by_name: string | null;
  start_time: string;
  end_time: string;
  status: 'Upcoming' | 'Ongoing' | 'Completed' | 'Cancelled';
}

export interface MaintenanceRequest {
  id: number;
  asset_id: number;
  asset_tag: string | null;
  asset_name: string | null;
  raised_by: number | null;
  raised_by_name: string | null;
  issue: string;
  priority: 'Low' | 'Medium' | 'High';
  photo_url: string | null;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Technician Assigned' | 'In Progress' | 'Resolved';
  technician: string | null;
  resolved_at: string | null;
}

export interface AuditCycle {
  id: number;
  name: string;
  scope_dept_or_location: string;
  start_date: string;
  end_date: string;
  status: 'Open' | 'Closed';
  auditors: User[];
}

export interface AuditItem {
  cycle_id: number;
  asset_id: number;
  asset_tag: string | null;
  asset_name: string | null;
  expected_location: string;
  verification: 'Pending' | 'Verified' | 'Missing' | 'Damaged';
  notes: string | null;
}

export interface Notification {
  id: number;
  user_id: number;
  type: 'info' | 'success' | 'warning' | 'danger';
  message: string;
  read: boolean;
  created_at: string;
}

export interface ActivityLog {
  id: number;
  actor_id: number | null;
  actor_name: string | null;
  action: string;
  entity_type: string;
  entity_id: number | null;
  timestamp: string;
}

export interface AssetHistory {
  id: number;
  event_type: string;
  description: string;
  actor_name: string | null;
  timestamp: string;
  location?: string | null;
  comments?: string | null;
}

export interface AssetAttachment {
  id: number;
  asset_id: number;
  file_name: string;
  file_url: string;
  file_type: string;
  uploaded_at: string;
}

