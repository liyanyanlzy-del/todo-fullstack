package com.intern.todo.mapper;

import com.intern.todo.entity.Todo;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

@Mapper
public interface TodoMapper {
    List<Todo> findAll();
    void insert(Todo todo);
    Todo findById(Long id);
    void update(Todo todo);
    void deleteById(Long id);
}
