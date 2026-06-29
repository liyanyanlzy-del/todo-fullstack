import { useState, useEffect } from 'react'

const API = 'http://localhost:8080/api/todos'

function App() {
  const [todos, setTodos] = useState([])
  const [input, setInput] = useState('')

  useEffect(() => {
    fetch(API)
      .then(res => res.json())
      .then(data => setTodos(data))
  }, [])

  function addTodo() {
    if (!input.trim()) return
    fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: input
    })
      .then(res => res.json())
      .then(newTodo => {
        setTodos([...todos, newTodo])
        setInput('')
      })
  }

  function toggleTodo(id) {
    fetch(`${API}/${id}`, { method: 'PUT' })
      .then(res => res.json())
      .then(updated => {
        setTodos(todos.map(t => t.id === id ? updated : t))
      })
  }

  function deleteTodo(id) {
    fetch(`${API}/${id}`, { method: 'DELETE' })
      .then(() => {
        setTodos(todos.filter(t => t.id !== id))
      })
  }

  return (
    <div style={{ maxWidth: 500, margin: '60px auto', fontFamily: 'sans-serif' }}>
      <h1>Todo List</h1>

      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addTodo()}
          placeholder="输入待办事项..."
          style={{ flex: 1, padding: '8px 12px', fontSize: 16 }}
        />
        <button onClick={addTodo} style={{ padding: '8px 16px', fontSize: 16 }}>
          添加
        </button>
      </div>

      <ul style={{ listStyle: 'none', padding: 0 }}>
        {todos.map(todo => (
          <li key={todo.id} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => toggleTodo(todo.id)}
            />
            <span style={{ flex: 1, textDecoration: todo.completed ? 'line-through' : 'none', color: todo.completed ? '#999' : '#000' }}>
              {todo.title}
            </span>
            <button onClick={() => deleteTodo(todo.id)} style={{ color: 'red', border: 'none', background: 'none', cursor: 'pointer', fontSize: 16 }}>
              删除
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default App
