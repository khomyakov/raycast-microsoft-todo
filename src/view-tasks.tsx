import {
  List,
  Detail,
  Toast,
  showToast,
  Action,
  ActionPanel,
  Icon,
  confirmAlert,
  Alert,
} from "@raycast/api";
import { useState, useEffect, useCallback } from "react";
import * as microsoft from "./api/oauth";
import {
  fetchTasks,
  getDefaultList,
  fetchLists,
  completeTask,
  uncompleteTask,
  deleteTask,
  createTask,
} from "./api/endpoints";
import { Task, TaskList } from "./types";
import { TaskItem } from "./components/TaskItem";
import { CreateTaskForm } from "./components/CreateTaskForm";

export default function Command() {
  const [isLoading, setIsLoading] = useState(true);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [lists, setLists] = useState<TaskList[]>([]);
  const [defaultListId, setDefaultListId] = useState<string>("");

  const loadTasks = useCallback(async () => {
    try {
      await microsoft.authorize();

      const allLists = await fetchLists();
      setLists(allLists);

      const defaultList = await getDefaultList();
      if (!defaultList) {
        showToast({
          style: Toast.Style.Failure,
          title: "No default task list found",
        });
        setIsLoading(false);
        return;
      }

      setDefaultListId(defaultList.id);
      const fetchedTasks = await fetchTasks(defaultList.id);
      setTasks(fetchedTasks);
    } catch (error) {
      console.error(error);
      showToast({
        style: Toast.Style.Failure,
        title: "Failed to load tasks",
        message: String(error),
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleComplete = async (task: Task) => {
    try {
      await completeTask(defaultListId, task.id);
      showToast({ style: Toast.Style.Success, title: "Task completed" });
      await loadTasks();
    } catch (error) {
      console.error(error);
      showToast({
        style: Toast.Style.Failure,
        title: "Failed to complete task",
        message: String(error),
      });
    }
  };

  const handleUncomplete = async (task: Task) => {
    try {
      await uncompleteTask(defaultListId, task.id);
      showToast({
        style: Toast.Style.Success,
        title: "Task marked incomplete",
      });
      await loadTasks();
    } catch (error) {
      console.error(error);
      showToast({
        style: Toast.Style.Failure,
        title: "Failed to update task",
        message: String(error),
      });
    }
  };

  const handleDelete = async (task: Task) => {
    const confirmed = await confirmAlert({
      title: "Delete Task",
      message: `Are you sure you want to delete "${task.title}"?`,
      primaryAction: {
        title: "Delete",
        style: Alert.ActionStyle.Destructive,
      },
    });

    if (!confirmed) return;

    try {
      await deleteTask(defaultListId, task.id);
      showToast({ style: Toast.Style.Success, title: "Task deleted" });
      await loadTasks();
    } catch (error) {
      console.error(error);
      showToast({
        style: Toast.Style.Failure,
        title: "Failed to delete task",
        message: String(error),
      });
    }
  };

  const handleCreateTask = async (
    listId: string,
    task: { title: string; body?: string; dueDate?: Date | null },
  ) => {
    await createTask(listId, task);
    await loadTasks();
  };

  if (isLoading) {
    return <Detail isLoading={true} />;
  }

  const incompleteTasks = tasks.filter((t) => t.status !== "completed");
  const completedTasks = tasks.filter((t) => t.status === "completed");

  return (
    <List
      isLoading={isLoading}
      searchBarPlaceholder="Search tasks..."
      actions={
        <ActionPanel>
          <Action.Push
            title="Create Task"
            icon={Icon.Plus}
            target={
              <CreateTaskForm
                lists={lists}
                defaultListId={defaultListId}
                onCreate={handleCreateTask}
              />
            }
          />
        </ActionPanel>
      }
    >
      <List.Section title="Tasks" subtitle={`${incompleteTasks.length} tasks`}>
        {incompleteTasks.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            listId={defaultListId}
            onComplete={handleComplete}
            onUncomplete={handleUncomplete}
            onDelete={handleDelete}
          />
        ))}
      </List.Section>

      {completedTasks.length > 0 && (
        <List.Section
          title="Completed"
          subtitle={`${completedTasks.length} tasks`}
        >
          {completedTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              listId={defaultListId}
              onComplete={handleComplete}
              onUncomplete={handleUncomplete}
              onDelete={handleDelete}
            />
          ))}
        </List.Section>
      )}
    </List>
  );
}
