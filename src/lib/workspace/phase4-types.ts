// Phase 4: Generic Notion-style Block, Database, Teamspace, Permission & Storage Types

export type TeamspaceAccessLevel = "open" | "closed" | "private";
export type PermissionRole = "full_access" | "can_edit" | "can_comment" | "can_view";
export type ResourceType = "page" | "database" | "database_view";
export type SubjectType = "user" | "teamspace" | "workspace" | "public";

export interface TeamspaceRecord {
  id: string;
  workspaceId: string;
  name: string;
  icon: string;
  description?: string | null;
  accessLevel: TeamspaceAccessLevel;
  createdBy: string;
  createdAt: string;
}

export interface PagePermissionRecord {
  id: string;
  workspaceId: string;
  resourceType: ResourceType;
  resourceId: string;
  subjectType: SubjectType;
  subjectId: string | null;
  subjectLabel?: string;
  subjectEmail?: string;
  role: PermissionRole;
}

export type BlockType =
  | "text"
  | "heading_1"
  | "heading_2"
  | "heading_3"
  | "heading_4"
  | "bulleted_list"
  | "numbered_list"
  | "to_do"
  | "toggle"
  | "quote"
  | "divider"
  | "callout"
  | "code"
  | "table"
  | "table_row"
  | "column_list"
  | "column"
  | "synced_block"
  | "equation"
  | "image"
  | "video"
  | "audio"
  | "file"
  | "bookmark"
  | "embed"
  | "linked_database_view"
  | "child_page"
  | "child_database"
  | "toc"
  | "breadcrumb";

export interface RichTextRun {
  text: string;
  bold?: boolean;
  italic?: boolean;
  code?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  href?: string;
  mentionPageId?: string;
}

export interface BlockRecord {
  id: string;
  workspaceId: string;
  pageId: string;
  parentBlockId: string | null;
  type: BlockType;
  position: string;
  content: {
    runs?: RichTextRun[];
    icon?: string;
    checked?: boolean;
    language?: string;
    databaseId?: string;
    viewId?: string;
    rows?: string[][];
    url?: string;
  };
  format: {
    color?: string;
    backgroundColor?: string;
    collapsed?: boolean;
  };
  version: number;
  deletedAt: string | null;
}

export type DatabasePropertyType =
  | "title"
  | "text"
  | "number"
  | "select"
  | "multi_select"
  | "status"
  | "date"
  | "person"
  | "file"
  | "checkbox"
  | "url"
  | "email"
  | "phone_number"
  | "auto_increment_id"
  | "relation"
  | "rollup"
  | "formula"
  | "created_time"
  | "created_by"
  | "last_edited_time"
  | "last_edited_by";

export interface SelectOption {
  id?: string;
  name: string;
  color?: string;
}

export type RollupAggregation = "count" | "count_values" | "sum" | "avg" | "checked";

export interface DatabasePropertyRecord {
  id: string;
  databaseId: string;
  name: string;
  slug: string;
  type: DatabasePropertyType;
  position: string;
  config: {
    options?: SelectOption[];
    targetDatabaseId?: string;
    relationPropertyId?: string;
    targetPropertyId?: string;
    aggregation?: RollupAggregation;
    expression?: string;
    prefix?: string;
  };
}

export type DatabaseViewLayout =
  | "table"
  | "board"
  | "calendar"
  | "timeline"
  | "list"
  | "gallery"
  | "chart";

export type FilterOperator =
  | "enum_is"
  | "enum_is_not"
  | "status_is"
  | "status_is_not"
  | "text_contains"
  | "date_is_before"
  | "date_is_on_or_after"
  | "is_empty"
  | "is_not_empty";

export interface FilterRule {
  type: "property";
  property: string;
  operator: FilterOperator;
  value?: string | number | boolean | null;
}

export interface FilterGroup {
  type: "group";
  operator: "and" | "or";
  filters: Array<FilterRule | FilterGroup>;
}

export interface SortRule {
  property: string;
  direction: "ascending" | "descending";
}

export interface GroupConfig {
  property: string;
  hideEmptyGroups?: boolean;
}

export interface DatabaseViewRecord {
  id: string;
  databaseId: string;
  hostBlockId?: string | null;
  name: string;
  layout: DatabaseViewLayout;
  position: string;
  peekMode: "side" | "center" | "full";
  visibleProperties: string[];
  filterConfig: FilterGroup;
  sortConfig: SortRule[];
  groupConfig?: GroupConfig | null;
  layoutConfig?: {
    dateProperty?: string;
    startDateProperty?: string;
    endDateProperty?: string;
  };
}

export interface FileRefValue {
  storagePath: string;
  filename: string;
  mimeType?: string;
  sizeBytes?: number;
}

export type PropertyCellValue =
  | string
  | number
  | boolean
  | string[]
  | FileRefValue[]
  | { start: string; end?: string | null }
  | null
  | undefined;

export interface DatabaseRowRecord {
  id: string;
  databaseId: string;
  pageId: string;
  autoId?: number | null;
  position: string;
  values: Record<string, PropertyCellValue>;
  createdAt: string;
  updatedAt: string;
}

export interface DatabaseSchema {
  id: string;
  workspaceId: string;
  hostPageId: string | null;
  title: string;
  icon: string;
  description?: string;
  isInline: boolean;
  autoIdPrefix?: string | null;
  properties: DatabasePropertyRecord[];
  views: DatabaseViewRecord[];
}

export interface FileAttachmentRecord {
  id: string;
  workspaceId: string;
  pageId: string | null;
  recordId: string | null;
  propertyId: string | null;
  storageBucket: string;
  storagePath: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
}
