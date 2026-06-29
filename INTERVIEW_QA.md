# 面试题库 — Todo List + 实习助手项目

## Spring Boot 基础

**Q: `@Entity` 注解的作用是什么？Spring Boot 是怎么知道要创建哪张表的？**

> `@Entity` 是 JPA 的注解，标记一个类为数据库实体。Spring Boot 启动时通过扫描 `@Entity` 类，结合 `ddl-auto` 配置，自动在数据库中创建或更新对应的表结构。表名默认是类名，也可以用 `@Table(name="xxx")` 指定。

---

**Q: `@Entity` 和普通 Java 类有什么区别？**

> 普通类只是内存中的数据容器，程序关闭数据就消失。加了 `@Entity` 的类和数据库表绑定，数据可以持久化存储，下次查询还能取出来。

---

**Q: `spring.jpa.hibernate.ddl-auto` 有哪些值，分别什么场景用？**

| 值 | 效果 | 场景 |
|---|---|---|
| `update` | 有变化就更新表结构，不删数据 | 开发阶段 |
| `create` | 每次启动重建表，数据全删 | 测试阶段 |
| `validate` | 只检查结构是否匹配，不改动 | 生产环境 |
| `none` | 什么都不做 | 生产环境 |

---

**Q: 注解（Annotation）和注释（Comment）有什么区别？**

> 注释是给人看的说明（`// 这是xxx`），程序完全忽略它。注解是以 `@` 开头的指令，给程序看，会影响程序的行为，比如 `@Entity`、`@Data`、`@Table`。

---

## JPA / 数据库

**Q: 什么是 JPA？**

> JPA（Java Persistence API）是 Java 操作数据库的一套标准规范。Spring Data JPA 是它的具体实现，让你不用手写 SQL，通过注解和接口就能完成数据库的增删改查。

---

**Q: 为什么需要 Service 层，Controller 直接调 Repository 不行吗？**

> 可以但不推荐。Service 层负责业务逻辑，Repository 层只负责数据库操作，Controller 只负责接收请求。三层分离的核心是**解耦**——改业务逻辑只动 Service，换数据库只动 Repository，互不影响，方便维护和测试。

---

**Q: JPA 和 MyBatis 怎么选？有什么区别？**

> JPA 通过注解和继承 JpaRepository 自动生成 SQL，开发效率高，适合简单 CRUD 场景。MyBatis 需要手写 SQL，灵活度高，适合复杂查询多的业务场景。国内大厂如阿里、字节更倾向于 MyBatis，因为对 SQL 有更强掌控力，性能调优也更方便。

---

## 待补充

> 后续每做完一个功能，继续在这里追加新的面试题。
