import { Action, ActionPanel, Color, Icon, List } from "@raycast/api";
import { Task } from "../types";

interface TaskItemProps {
  task: Task;
  listId: string;
  onComplete: (task: Task) => void;
  onUncomplete: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskItem({
  task,
  onComplete,
  onUncomplete,
  onDelete,
}: TaskItemProps) {
  const isCompleted = task.status === "completed";

  const accessories: List.Item.Accessory[] = [];

  if (task.dueDateTime) {
    const dueDate = new Date(task.dueDateTime.dateTime);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const isOverdue = dueDate < today && !isCompleted;

    accessories.push({
      date: dueDate,
      tooltip: `Due: ${dueDate.toLocaleDateString()}`,
      icon: isOverdue
        ? { source: Icon.Calendar, tintColor: Color.Red }
        : undefined,
    });
  }

  if (task.importance === "high") {
    accessories.push({
      icon: { source: Icon.ExclamationMark, tintColor: Color.Red },
      tooltip: "High importance",
    });
  }

  return (
    <List.Item
      id={task.id}
      title={task.title}
      subtitle={task.body?.content}
      icon={
        isCompleted
          ? { source: Icon.CheckCircle, tintColor: Color.Green }
          : Icon.Circle
      }
      accessories={accessories}
      actions={
        <ActionPanel>
          <ActionPanel.Section>
            {isCompleted ? (
              <Action
                title="Mark as Incomplete"
                icon={Icon.Circle}
                onAction={() => onUncomplete(task)}
              />
            ) : (
              <Action
                title="Mark as Complete"
                icon={Icon.CheckCircle}
                onAction={() => onComplete(task)}
              />
            )}
          </ActionPanel.Section>
          <ActionPanel.Section>
            <Action
              title="Delete Task"
              icon={Icon.Trash}
              style={Action.Style.Destructive}
              onAction={() => onDelete(task)}
            />
          </ActionPanel.Section>
        </ActionPanel>
      }
    />
  );
}
