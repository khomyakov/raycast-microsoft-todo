// Microsoft Graph To Do API Types

export interface TaskList {
  id: string;
  displayName: string;
  isOwner: boolean;
  isShared: boolean;
  wellknownListName:
    | "none"
    | "defaultList"
    | "flaggedEmails"
    | "unknownFutureValue";
}

export interface TaskListsResponse {
  value: TaskList[];
}

export interface Task {
  id: string;
  title: string;
  status:
    | "notStarted"
    | "inProgress"
    | "completed"
    | "waitingOnOthers"
    | "deferred";
  importance: "low" | "normal" | "high";
  body?: {
    content: string;
    contentType: "text" | "html";
  };
  dueDateTime?: {
    dateTime: string;
    timeZone: string;
  };
  createdDateTime: string;
  lastModifiedDateTime: string;
  completedDateTime?: {
    dateTime: string;
    timeZone: string;
  };
}

export interface TasksResponse {
  value: Task[];
}

export interface TaskForm {
  title: string;
  body?: string;
  dueDate?: Date | null;
}
