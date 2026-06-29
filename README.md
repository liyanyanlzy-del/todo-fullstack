# Todo List 全栈项目

> 用 Spring Boot + React + PostgreSQL 实现的 Todo List，覆盖完整的全栈开发流程。

---

## 项目背景

作为学习 Java 全栈开发的练手项目，目标是掌握 Spring Boot 三层架构、MyBatis 数据库操作、React 前端开发，并连接真实的云数据库。

---

## 技术栈

| 模块 | 技术 |
|------|------|
| 后端 | Java 21 + Spring Boot 3.5 |
| ORM | MyBatis（先实现了 JPA 版，后重构为 MyBatis） |
| 数据库 | PostgreSQL（Supabase 云数据库）|
| 前端 | React 18 + Vite |
| 构建工具 | Maven |

---

## 功能

- 新增 Todo
- 查看所有 Todo
- 切换完成状态（点击勾选框）
- 删除 Todo

---

## 三层架构

```
Controller（接收 HTTP 请求）
    ↓
Service（业务逻辑）
    ↓
Mapper（操作数据库）
    ↓
PostgreSQL
```

### Entity（数据模型）
```java
@Data
public class Todo {
    private Long id;
    private String title;
    private Boolean completed = false;
}
```

`@Data` 是 Lombok 注解，自动生成 getter/setter/toString，不用手写。

### Mapper（数据库操作）
使用 MyBatis，接口 + XML 分离：
- `TodoMapper.java`：定义方法签名
- `mapper/TodoMapper.xml`：写实际 SQL

```xml
<insert id="insert" useGeneratedKeys="true" keyProperty="id">
    INSERT INTO todos (title, completed) VALUES (#{title}, #{completed})
</insert>
```

`useGeneratedKeys="true"` + `keyProperty="id"` 的作用：INSERT 后自动把数据库生成的自增 id 回填到 Java 对象。

### Service（业务逻辑）
```java
@Service
public class TodoService {
    private final TodoMapper todoMapper;

    public TodoService(TodoMapper todoMapper) {  // Spring IoC 自动注入
        this.todoMapper = todoMapper;
    }
}
```

### Controller（HTTP 接口）
```java
@RestController
@RequestMapping("/api/todos")
@CrossOrigin(origins = "*")
public class TodoController {
    @GetMapping       // GET  /api/todos
    @PostMapping      // POST /api/todos
    @PutMapping("/{id}")    // PUT  /api/todos/1
    @DeleteMapping("/{id}") // DELETE /api/todos/1
}
```

---

## Spring Boot 核心概念

### IoC（控制反转）
传统写法：`TodoService service = new TodoService();`（你自己控制对象创建）

Spring 写法：加 `@Service` 注解，Spring 容器自动创建，用的时候直接注入。

**好处：** 对象生命周期由 Spring 管，不会重复创建，也方便测试时替换实现。

### AOP（面向切面编程）
把日志、权限校验、事务这些**横切关注点**从业务代码里抽出来。

比如记录每个接口的耗时，不用在每个方法里写计时代码，统一在"切面"里处理。

---

## React 核心概念

### useState — 状态管理
```jsx
const [todos, setTodos] = useState([])  // todos 变了，页面自动重新渲染
```

### useEffect — 副作用
```jsx
useEffect(() => {
    fetch('/api/todos').then(res => res.json()).then(data => setTodos(data))
}, [])  // [] 表示只在页面加载时执行一次
```

### 数据流
```
用户操作 → 调用 setState → React 重新渲染页面
用户操作 → fetch 后端 → 后端改数据库 → 返回新数据 → setState → 重新渲染
```

---

## JPA vs MyBatis

| | JPA | MyBatis |
|---|---|---|
| 写 SQL | 不用，自动生成 | 手写 SQL |
| 启动速度 | 慢（约 7 秒，建表检查） | 快（约 1.3 秒）|
| 灵活性 | 低（复杂查询麻烦）| 高（SQL 完全自定义）|
| 适合场景 | 快速原型 | 复杂业务、高性能要求 |

这个项目先用 JPA 实现，再重构为 MyBatis，两种方案都亲手做过。

---

## 数据库连接（Supabase）

直连地址（`db.xxx.supabase.co:5432`）在国内 DNS 解析失败。
需要用 **Transaction pooler** 地址（`aws-xxx.pooler.supabase.com:6543`）。

```properties
spring.datasource.url=jdbc:postgresql://aws-1-ap-northeast-1.pooler.supabase.com:6543/postgres
spring.datasource.username=postgres.xxxxx
spring.datasource.password=your_password
```

---

## 项目结构

```
todo/
├── todo/                          Spring Boot 后端
│   ├── src/main/java/com/intern/todo/
│   │   ├── TodoApplication.java   程序入口
│   │   ├── entity/Todo.java       数据模型
│   │   ├── mapper/TodoMapper.java Mapper 接口
│   │   ├── service/TodoService.java 业务逻辑
│   │   └── controller/TodoController.java HTTP 接口
│   └── src/main/resources/
│       ├── application.properties 数据库配置
│       └── mapper/TodoMapper.xml  SQL 文件
└── frontend/                      React 前端
    ├── src/App.jsx                 主组件（含所有 UI 和 fetch 逻辑）
    └── src/main.jsx                入口文件
```

---

## 本地运行

```bash
# 后端（需要 JDK 21）
cd todo
./mvnw spring-boot:run

# 前端
cd frontend
npm install
npm run dev
```

访问 http://localhost:5173 查看效果。
