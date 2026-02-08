import fetch from "node-fetch";
import {
  Task,
  TaskForm,
  TaskList,
  TaskListsResponse,
  TasksResponse,
} from "../types";
import { client } from "./oauth";

const GRAPH_API_BASE = "https://graph.microsoft.com/v1.0";

async function getAccessToken(): Promise<string> {
  const tokens = await client.getTokens();
  if (!tokens?.accessToken) {
    throw new Error("Not authenticated");
  }
  return tokens.accessToken;
}

export async function fetchLists(): Promise<TaskList[]> {
  const accessToken = await getAccessToken();
  const response = await fetch(`${GRAPH_API_BASE}/me/todo/lists`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    console.error("fetch lists error:", await response.text());
    throw new Error(response.statusText);
  }

  const json = (await response.json()) as TaskListsResponse;
  return json.value;
}

export async function getDefaultList(): Promise<TaskList | undefined> {
  const lists = await fetchLists();
  return lists.find((list) => list.wellknownListName === "defaultList");
}

export async function fetchTasks(listId: string): Promise<Task[]> {
  const accessToken = await getAccessToken();
  const response = await fetch(
    `${GRAPH_API_BASE}/me/todo/lists/${listId}/tasks`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    },
  );

  if (!response.ok) {
    console.error("fetch tasks error:", await response.text());
    throw new Error(response.statusText);
  }

  const json = (await response.json()) as TasksResponse;

  // Sort: incomplete tasks first (by due date), then completed tasks (by completion date)
  return json.value.sort((a, b) => {
    if (a.status === "completed" && b.status !== "completed") return 1;
    if (a.status !== "completed" && b.status === "completed") return -1;

    if (a.status === "completed" && b.status === "completed") {
      const dateA = a.completedDateTime
        ? new Date(a.completedDateTime.dateTime)
        : new Date(0);
      const dateB = b.completedDateTime
        ? new Date(b.completedDateTime.dateTime)
        : new Date(0);
      return dateB.getTime() - dateA.getTime();
    }

    // Both incomplete - sort by due date
    const dueDateA = a.dueDateTime ? new Date(a.dueDateTime.dateTime) : null;
    const dueDateB = b.dueDateTime ? new Date(b.dueDateTime.dateTime) : null;

    if (dueDateA && dueDateB) return dueDateA.getTime() - dueDateB.getTime();
    if (dueDateA) return -1;
    if (dueDateB) return 1;
    return 0;
  });
}

export async function createTask(
  listId: string,
  task: TaskForm,
): Promise<Task> {
  const accessToken = await getAccessToken();

  const body: Record<string, unknown> = {
    title: task.title,
  };

  if (task.body) {
    body.body = {
      content: task.body,
      contentType: "text",
    };
  }

  if (task.dueDate) {
    body.dueDateTime = {
      dateTime: task.dueDate.toISOString().split("T")[0] + "T00:00:00",
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    };
  }

  const response = await fetch(
    `${GRAPH_API_BASE}/me/todo/lists/${listId}/tasks`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
  );

  if (!response.ok) {
    console.error("create task error:", await response.text());
    throw new Error(response.statusText);
  }

  return (await response.json()) as Task;
}

export async function completeTask(
  listId: string,
  taskId: string,
): Promise<Task> {
  const accessToken = await getAccessToken();

  const response = await fetch(
    `${GRAPH_API_BASE}/me/todo/lists/${listId}/tasks/${taskId}`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status: "completed" }),
    },
  );

  if (!response.ok) {
    console.error("complete task error:", await response.text());
    throw new Error(response.statusText);
  }

  return (await response.json()) as Task;
}

export async function uncompleteTask(
  listId: string,
  taskId: string,
): Promise<Task> {
  const accessToken = await getAccessToken();

  const response = await fetch(
    `${GRAPH_API_BASE}/me/todo/lists/${listId}/tasks/${taskId}`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status: "notStarted" }),
    },
  );

  if (!response.ok) {
    console.error("uncomplete task error:", await response.text());
    throw new Error(response.statusText);
  }

  return (await response.json()) as Task;
}

export async function deleteTask(
  listId: string,
  taskId: string,
): Promise<void> {
  const accessToken = await getAccessToken();

  const response = await fetch(
    `${GRAPH_API_BASE}/me/todo/lists/${listId}/tasks/${taskId}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  );

  if (!response.ok) {
    console.error("delete task error:", await response.text());
    throw new Error(response.statusText);
  }
}
