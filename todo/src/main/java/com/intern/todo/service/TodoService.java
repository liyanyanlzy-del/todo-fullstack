package com.intern.todo.service;

import com.intern.todo.entity.Todo;
import com.intern.todo.mapper.TodoMapper;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TodoService {

    private final TodoMapper todoMapper;

    public TodoService(TodoMapper todoMapper) {
        this.todoMapper = todoMapper;
    }

    public List<Todo> getAllTodos() {
        return todoMapper.findAll();
    }

    public Todo createTodo(String title) {
        Todo todo = new Todo();
        todo.setTitle(title);
        todo.setCompleted(false);
        todoMapper.insert(todo);
        return todo;
    }

    public Todo toggleTodo(Long id) {
        Todo todo = todoMapper.findById(id);
        if (todo == null) throw new RuntimeException("Todo not found");
        todo.setCompleted(!todo.getCompleted());
        todoMapper.update(todo);
        return todo;
    }

    public void deleteTodo(Long id) {
        todoMapper.deleteById(id);
    }
}
