# 学习总结：从零到全栈 + AI Agent

> 记录通过这个 Todo List 项目学到的所有知识，包括概念理解、代码写法、踩过的坑。

---

## 一、Java 基础

### 1. 注解（Annotation）是什么

注解就是代码上面的 `@xxx`，本质是**给代码加标签**，告诉框架"这个类/方法/字段有什么特殊含义"。

```java
@Service          // 告诉 Spring：这是一个服务类，帮我管理它的生命周期
@RestController   // 告诉 Spring：这个类的方法返回值直接序列化成 JSON
@GetMapping       // 告诉 Spring：这个方法处理 GET 请求
```

没有注解的话，你要自己手动注册每个类、手动配置路由，代码量巨大。

### 2. package 和 import

```java
package com.intern.todo.controller;  // 声明这个文件属于哪个包（类似 Python 的模块路径）

import com.intern.todo.entity.Todo;   // 引入另一个包的类（类似 Python 的 from ... import ...）
```

### 3. 访问修饰符

| 修饰符 | 含义 |
|--------|------|
| `public` | 任何地方都能访问 |
| `private` | 只有本类能访问 |
| `final` | 不能被修改（类似常量） |

```java
private final TodoMapper todoMapper;  // 只有本类能用，且只能赋值一次
```

---

## 二、Spring Boot 核心

### 1. IoC（控制反转）—— 最重要的概念

**传统写法（你控制对象创建）：**
```java
TodoMapper mapper = new TodoMapper();
TodoService service = new TodoService(mapper);
TodoController controller = new TodoController(service);
```

**Spring 写法（Spring 控制对象创建）：**
```java
@Service         // 加这个注解，Spring 自动创建 TodoService
@Mapper          // 加这个注解，MyBatis 自动创建 TodoMapper
@RestController  // 加这个注解，Spring 自动创建 TodoController
```

Spring 启动时扫描所有注解，自动创建对象，自动把依赖注入进去。你不用写任何 `new`。

**为什么叫"控制反转"：** 以前你控制对象创建，现在控制权给了 Spring（反转了）。

**面试怎么回答：** IoC 是把对象的创建和依赖管理交给 Spring 容器，开发者只需声明依赖关系，不用手动 new 对象。好处是解耦、方便测试、易于维护。

### 2. DI（依赖注入）—— IoC 的实现方式

Spring 把你需要的对象"注入"进来，有三种方式：

```java
// 方式1：构造函数注入（推荐）
public TodoService(TodoMapper todoMapper) {
    this.todoMapper = todoMapper;  // Spring 传进来的
}

// 方式2：@Autowired 字段注入（不推荐，不好测试）
@Autowired
private TodoMapper todoMapper;
```

### 3. AOP（面向切面编程）

**场景：** 每个接口都要记录日志、检查权限、统计耗时——但不能把这些代码写进每个方法里。

**解决方案：** 定义一个"切面"，指定在哪些方法执行前/后自动运行。

```java
@Aspect
@Component
public class LoggingAspect {
    @Before("execution(* com.intern.todo.controller.*.*(..))")
    public void logBefore(JoinPoint joinPoint) {
        System.out.println("调用了：" + joinPoint.getSignature().getName());
    }
}
```

**关键概念：**
- **切点（Pointcut）：** 在哪些方法上生效（上面的 `execution(...)` 表达式）
- **通知（Advice）：** 在什么时机执行（`@Before` 前、`@After` 后、`@Around` 前后）
- **切面（Aspect）：** 切点 + 通知的组合

**这个项目里 AOP 的隐式使用：** Spring 的事务管理 `@Transactional` 就是用 AOP 实现的。

### 4. 三层架构

```
Controller  接收 HTTP 请求，参数校验，返回 HTTP 响应
    ↓
Service     业务逻辑（创建 Todo 时设置 completed=false）
    ↓
Mapper      数据库 CRUD 操作
```

**为什么要分层？**
- 职责清晰，每层只做一件事
- 修改数据库（MySQL 换 PostgreSQL）只改 Mapper，不影响 Service 和 Controller
- 测试方便，可以单独测试每一层

---

## 三、MyBatis

### 1. 和 JPA 的区别

| | JPA（Hibernate） | MyBatis |
|---|---|---|
| SQL | 自动生成 | 手写 |
| 启动速度 | 慢（7秒，扫描实体、建表）| 快（1.3秒）|
| 学习曲线 | 陡（要理解实体关系、懒加载等）| 平（会 SQL 就会）|
| 灵活性 | 低（复杂查询写 JPQL 很麻烦）| 高 |

**这个项目先用 JPA 实现，再重构为 MyBatis，亲身对比了两者差异。**

### 2. Mapper 接口 + XML 分离

```java
// TodoMapper.java：只定义方法，不写 SQL
@Mapper
public interface TodoMapper {
    List<Todo> findAll();
    void insert(Todo todo);
}
```

```xml
<!-- TodoMapper.xml：写真正的 SQL -->
<select id="findAll" resultType="com.intern.todo.entity.Todo">
    SELECT * FROM todos
</select>

<insert id="insert" useGeneratedKeys="true" keyProperty="id">
    INSERT INTO todos (title, completed) VALUES (#{title}, #{completed})
</insert>
```

- `#{title}` 是占位符，MyBatis 自动从 Todo 对象取值，防 SQL 注入
- `useGeneratedKeys="true"` + `keyProperty="id"`：INSERT 后把数据库自增 id 回填到对象

### 3. 配置

```properties
mybatis.mapper-locations=classpath:mapper/*.xml      # XML 文件位置
mybatis.configuration.map-underscore-to-camel-case=true  # 数据库 is_completed → Java isCompleted
```

---

## 四、HTTP 和 RESTful API

### REST 的四个操作

| HTTP 方法 | 注解 | 操作 | 例子 |
|-----------|------|------|------|
| GET | `@GetMapping` | 查询 | 获取所有 Todo |
| POST | `@PostMapping` | 新建 | 创建一条 Todo |
| PUT | `@PutMapping` | 修改 | 切换完成状态 |
| DELETE | `@DeleteMapping` | 删除 | 删除一条 Todo |

### 路径变量

```java
@DeleteMapping("/{id}")
public void deleteTodo(@PathVariable Long id) { ... }
```

`{id}` 是路径占位符，比如请求 `DELETE /api/todos/3`，Spring 自动把 `3` 赋给 id 参数。

### @RequestBody 和 @PathVariable

```java
@PostMapping
public Todo createTodo(@RequestBody String title) { ... }
// @RequestBody：从请求体（body）里取值

@DeleteMapping("/{id}")
public void deleteTodo(@PathVariable Long id) { ... }
// @PathVariable：从 URL 路径里取值
```

### 跨域（CORS）

前端在 localhost:5173，后端在 localhost:8080，端口不同 = 跨域，浏览器默认拦截。

```java
@CrossOrigin(origins = "*")  // 允许所有来源跨域
```

---

## 五、Lombok

```java
@Data  // 自动生成 getter、setter、toString、equals、hashCode
public class Todo {
    private Long id;
    private String title;
    private Boolean completed = false;
}
```

没有 `@Data`，你要手写：
```java
public Long getId() { return id; }
public void setId(Long id) { this.id = id; }
public String getTitle() { return title; }
// ... 很多行
```

---

## 六、Maven

### pom.xml 的作用

就是 `requirements.txt` 的升级版，不仅列出依赖，还能：
- 指定 Java 版本
- 配置打包方式
- 运行测试

### 常用命令

```bash
./mvnw spring-boot:run    # 启动项目
./mvnw clean package      # 打包成 jar 文件
./mvnw test               # 运行测试
```

---

## 七、React

### 1. 组件和 JSX

React 把页面拆成**组件**，每个组件是一个函数，返回 JSX（像 HTML 的语法）。

```jsx
function App() {
    return (
        <div>
            <h1>Todo List</h1>
        </div>
    )
}
```

### 2. useState — 状态管理

```jsx
const [todos, setTodos] = useState([])  // todos 是当前值，setTodos 是修改函数
```

**关键点：** 必须用 `setTodos(...)` 来修改，不能直接 `todos = [...]`。
因为只有通过 setter，React 才知道数据变了，才会重新渲染页面。

### 3. useEffect — 生命周期

```jsx
useEffect(() => {
    fetch('/api/todos').then(res => res.json()).then(data => setTodos(data))
}, [])  // 第二个参数 [] 表示"只在组件第一次挂载时执行"
```

类比理解：相当于"页面加载完成后自动执行"。

### 4. 事件处理

```jsx
<input
    onChange={e => setInput(e.target.value)}   // 输入框每次变化更新 state
    onKeyDown={e => e.key === 'Enter' && addTodo()}  // 按回车添加
/>
```

### 5. 列表渲染

```jsx
{todos.map(todo => (
    <li key={todo.id}>
        {todo.title}
    </li>
))}
```

`key={todo.id}` 是必须的，React 用它追踪哪些元素变了，优化渲染性能。

### 6. 条件样式

```jsx
<span style={{
    textDecoration: todo.completed ? 'line-through' : 'none',
    color: todo.completed ? '#999' : '#000'
}}>
```

---

## 八、PostgreSQL + Supabase

### 为什么选云数据库

本地 PostgreSQL 需要安装、配置，别人访问你的项目时连不上。
Supabase 提供免费的 PostgreSQL 云数据库，直接用连接字符串连接。

### 坑：国内无法直连

Supabase 直连地址（`db.xxx.supabase.co:5432`）国内 DNS 解析失败。
需要用 **Transaction pooler** 地址（`aws-xxx.pooler.supabase.com:6543`）。

### 数据库表结构

```sql
CREATE TABLE todos (
    id        BIGSERIAL PRIMARY KEY,
    title     TEXT NOT NULL,
    completed BOOLEAN DEFAULT FALSE
);
```

- `BIGSERIAL`：自动自增的大整数，对应 Java 的 `Long`
- `DEFAULT FALSE`：插入时不传 completed，默认为 false

---

## 九、Git 工作流

```bash
git init                          # 初始化仓库
git add .                         # 暂存所有改动
git commit -m "feat: 初始化项目"   # 提交
git remote add origin <url>       # 关联远程仓库
git push -u origin main           # 推送
```

**.gitignore 的重要性：** 一定要把 `application.properties`（含密码）加入 .gitignore，不能上传到 GitHub。
用 `application.properties.example` 替代，只记录配置项的格式，不含真实值。

---

## 十、踩过的坑

| 坑 | 原因 | 解决 |
|----|------|------|
| Supabase 直连失败 | 国内 DNS 解析问题 | 换 Transaction pooler 地址 |
| MyBatis 找不到 XML | `mapper-locations` 配置路径错误 | 改为 `classpath:mapper/*.xml` |
| INSERT 后 id 是 null | 没配置 `useGeneratedKeys` | 加 `useGeneratedKeys="true" keyProperty="id"` |
| 前端跨域报错 | 前后端端口不同 | 后端加 `@CrossOrigin(origins = "*")` |
| JPA 启动慢 7 秒 | JPA 启动时检查/创建表结构 | 换成 MyBatis，启动 1.3 秒 |
