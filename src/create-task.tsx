import { Detail, Toast, showToast } from "@raycast/api";
import { useState, useEffect } from "react";
import * as microsoft from "./api/oauth";
import { fetchLists, getDefaultList, createTask } from "./api/endpoints";
import { TaskList, TaskForm } from "./types";
import { CreateTaskForm } from "./components/CreateTaskForm";

export default function Command() {
  const [isLoading, setIsLoading] = useState(true);
  const [lists, setLists] = useState<TaskList[]>([]);
  const [defaultListId, setDefaultListId] = useState<string>("");

  useEffect(() => {
    (async () => {
      try {
        await microsoft.authorize();

        const allLists = await fetchLists();
        setLists(allLists);

        const defaultList = await getDefaultList();
        if (defaultList) {
          setDefaultListId(defaultList.id);
        } else if (allLists.length > 0) {
          setDefaultListId(allLists[0].id);
        }

        setIsLoading(false);
      } catch (error) {
        console.error(error);
        showToast({
          style: Toast.Style.Failure,
          title: "Failed to load",
          message: String(error),
        });
        setIsLoading(false);
      }
    })();
  }, []);

  const handleCreate = async (listId: string, task: TaskForm) => {
    await createTask(listId, task);
  };

  if (isLoading) {
    return <Detail isLoading={true} />;
  }

  if (lists.length === 0) {
    return (
      <Detail markdown="No task lists found. Please create a list in Microsoft To Do first." />
    );
  }

  return (
    <CreateTaskForm
      lists={lists}
      defaultListId={defaultListId}
      onCreate={handleCreate}
    />
  );
}
