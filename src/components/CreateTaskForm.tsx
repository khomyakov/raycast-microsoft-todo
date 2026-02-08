import {
  Action,
  ActionPanel,
  Form,
  showToast,
  Toast,
  useNavigation,
} from "@raycast/api";
import { useState } from "react";
import { TaskList, TaskForm } from "../types";

interface CreateTaskFormProps {
  lists: TaskList[];
  defaultListId: string;
  onCreate: (listId: string, task: TaskForm) => Promise<void>;
}

export function CreateTaskForm({
  lists,
  defaultListId,
  onCreate,
}: CreateTaskFormProps) {
  const { pop } = useNavigation();
  const [isLoading, setIsLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [selectedListId, setSelectedListId] = useState(defaultListId);

  const handleSubmit = async () => {
    if (!title.trim()) {
      showToast({ style: Toast.Style.Failure, title: "Title is required" });
      return;
    }

    setIsLoading(true);
    try {
      await onCreate(selectedListId, {
        title: title.trim(),
        body: notes.trim() || undefined,
        dueDate: dueDate,
      });
      showToast({ style: Toast.Style.Success, title: "Task created" });
      pop();
    } catch (error) {
      console.error(error);
      showToast({
        style: Toast.Style.Failure,
        title: "Failed to create task",
        message: String(error),
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Form
      isLoading={isLoading}
      actions={
        <ActionPanel>
          <Action.SubmitForm title="Create Task" onSubmit={handleSubmit} />
        </ActionPanel>
      }
    >
      <Form.TextField
        id="title"
        title="Title"
        placeholder="Enter task title"
        value={title}
        onChange={setTitle}
      />
      <Form.TextArea
        id="notes"
        title="Notes"
        placeholder="Optional notes"
        value={notes}
        onChange={setNotes}
      />
      <Form.DatePicker
        id="dueDate"
        title="Due Date"
        value={dueDate}
        onChange={setDueDate}
      />
      <Form.Dropdown
        id="list"
        title="List"
        value={selectedListId}
        onChange={setSelectedListId}
      >
        {lists.map((list) => (
          <Form.Dropdown.Item
            key={list.id}
            value={list.id}
            title={list.displayName}
          />
        ))}
      </Form.Dropdown>
    </Form>
  );
}
