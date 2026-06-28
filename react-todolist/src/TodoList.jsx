import { useState, useEffect } from 'react';
import './TodoList.css';

function TodoList() {
  // 输入框内容
  const [inputValue, setInputValue] = useState('');
  // 当前正在编辑的项 id，null 表示非编辑状态
  const [editId, setEditId] = useState(null);
  // 编辑时临时输入值
  const [editValue, setEditValue] = useState('');

  // 初始化：从 localStorage 读取数据
  const [todoList, setTodoList] = useState(() => {
    const localData = localStorage.getItem('todoList');
    return localData ? JSON.parse(localData) : [];
  });

  // 数据变化时自动存入 localStorage（持久化）
  useEffect(() => {
    localStorage.setItem('todoList', JSON.stringify(todoList));
  }, [todoList]);

  // 添加待办
  const addTodo = () => {
    const val = inputValue.trim();
    if (!val) return;
    const newTodo = {
      id: Date.now(),
      text: val,
      completed: false // 新增完成状态
    };
    setTodoList([...todoList, newTodo]);
    setInputValue('');
  };

  // 删除待办
  const delTodo = (id) => {
    setTodoList(todoList.filter(item => item.id !== id));
    // 删除时退出编辑状态
    if (editId === id) setEditId(null);
  };

  // 切换完成状态
  const toggleCompleted = (id) => {
    setTodoList(todoList.map(item => 
      item.id === id ? { ...item, completed: !item.completed } : item
    ));
  };

  // 进入编辑模式
  const startEdit = (item) => {
    setEditId(item.id);
    setEditValue(item.text);
  };

  // 保存编辑内容
  const saveEdit = (id) => {
    const val = editValue.trim();
    if (!val) return;
    setTodoList(todoList.map(item => 
      item.id === id ? { ...item, text: val } : item
    ));
    setEditId(null); // 退出编辑
  };

  // 取消编辑
  const cancelEdit = () => {
    setEditId(null);
  };

  return (
    <div className="todo-container">
      <h2>React 待办清单</h2>

      {/* 新增待办输入区 */}
      <div className="input-box">
        <input
          type="text"
          placeholder="请输入待办事项..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addTodo()}
        />
        <button onClick={addTodo}>添加</button>
      </div>

      {/* 待办列表 */}
      <ul className="todo-list">
        {todoList.length === 0 ? (
          <li className="empty">暂无待办事项</li>
        ) : (
          todoList.map(todo => (
            <li key={todo.id} className={todo.completed ? 'completed-item' : ''}>
              {/* 编辑模式 */}
              {editId === todo.id ? (
                <div className="edit-box">
                  <input
                    type="text"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                  />
                  <button className="save-btn" onClick={() => saveEdit(todo.id)}>保存</button>
                  <button className="cancel-btn" onClick={cancelEdit}>取消</button>
                </div>
              ) : (
                <>
                  {/* 完成复选框 + 文本 */}
                  <div className="todo-text">
                    <input
                      type="checkbox"
                      checked={todo.completed}
                      onChange={() => toggleCompleted(todo.id)}
                    />
                    <span>{todo.text}</span>
                  </div>
                  {/* 操作按钮 */}
                  <div className="btn-group">
                    <button className="edit-btn" onClick={() => startEdit(todo)}>编辑</button>
                    <button className="del-btn" onClick={() => delTodo(todo.id)}>删除</button>
                  </div>
                </>
              )}
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

export default TodoList;