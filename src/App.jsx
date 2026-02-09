import { useState, useEffect } from "react";
import "./App.css";
import supabase from "./supabase-client";

function App() {
  const [todoList, setTodoList] = useState([]);
  const [newTodo, setNewTodo] = useState("");

  //Create Todo
  const addTodo = async () => {
    const newTodoData = {
      name: newTodo,
      isCompleted: false,
    };

    const { data, error } = await supabase
      .from("TodoList")
      .insert([newTodoData])
      .select()
      .single();

    if (error) {
      console.log("Errr adding todo", error);
    } else if (data) {
      setTodoList((prev) => [...prev, data]);
      setNewTodo("");
      alert("New Todo has been created");
    }
  };

  //Read or Fetch Todo
  const fetchTodos = async () => {
    const { data, error } = await supabase
      .from("TodoList")
      .select("*")
      .order("name", { ascending: true });

    if (error) {
      console.log("Error fetching", error);
    } else {
      setTodoList(data);
    }
  };

  //Update todo
  const toggleComplete = async (todo) => {
    const { data, error } = await supabase
      .from("TodoList")
      .update({ isCompleted: !todo.isCompleted })
      .eq("id", todo.id)
      .select()
      .single();

    if (error) {
      console.log("Error updating todo", error);
    } else if (data) {
      setTodoList((prevList) =>
        prevList.map((item) =>
          item.id === data.id
            ? { ...item, isCompleted: data.isCompleted }
            : item,
        ),
      );
    }
  };

  //Delete todo
  const deleteTodo = async (id) => {
    const { error } = await supabase.from("TodoList").delete().eq("id", id);

    if (error) {
      console.log("Error deleting todo", error);
    } else {
      setTodoList((prevList) => prevList.filter((item) => item.id !== id));
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  return (
    <div className="w-96">
      <h1>Todo List</h1>
      <div>
        <input
          type="text"
          placeholder="New Todo..."
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
        />
        <button onClick={addTodo}>Add Todo Item</button>
      </div>
      <ul>
        {todoList.map((todo) => (
          <li key={todo.id} className="flex items-center justify-between mb-2">
            <span
              className={todo.isCompleted ? "line-through text-gray-500" : ""}
            >
              {todo.name}
            </span>
            <div>
              <button
                onClick={() => toggleComplete(todo)}
                className="bg-green-500 text-white px-2 py-1 rounded mr-2"
              >
                {todo.isCompleted ? "Undo" : "Done"}
              </button>
              <button
                onClick={() => deleteTodo(todo.id)}
                className="bg-red-500 text-white px-2 py-1 rounded"
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
