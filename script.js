const STORAGE_KEY = 'simple_todos_v1';
    const taskInput = document.getElementById('taskInput');
    const addBtn = document.getElementById('addBtn');
    const todoListEl = document.getElementById('todoList');
    const countText = document.getElementById('countText');
    const clearCompleted = document.getElementById('clearCompleted');
    const clearAll = document.getElementById('clearAll');

    let todos = loadTodos();

    function loadTodos(){
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
      } catch(e){
        console.error('load error', e);
        return [];
      }
    }
    function saveTodos(){
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    }

    function render(){
      todoListEl.innerHTML = '';
      if (todos.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'empty';
        empty.textContent = 'No tasks yet — add your first task!';
        todoListEl.appendChild(empty);
      } else {
        todos.forEach((t, idx) => {
          const li = document.createElement('li');
          li.className = 'item';
          // checkbox
          const checkbox = document.createElement('input');
          checkbox.type = 'checkbox';
          checkbox.checked = t.done || false;
          checkbox.addEventListener('change', () => {
            todos[idx].done = checkbox.checked;
            saveTodos(); render(); updateCount();
          });

          // text / edit input
          const textEl = document.createElement('div');
          textEl.className = 'text' + (t.done ? ' completed' : '');
          textEl.textContent = t.text;

          // actions
          const actions = document.createElement('div');
          actions.className = 'actions';

          const editBtn = document.createElement('button');
          editBtn.className = 'icon-btn';
          editBtn.innerText = 'Edit';
          editBtn.addEventListener('click', () => startEdit(idx, textEl));

          const delBtn = document.createElement('button');
          delBtn.className = 'icon-btn danger';
          delBtn.innerText = 'Delete';
          delBtn.addEventListener('click', () => {
            if (confirm('Delete this task?')) {
              todos.splice(idx,1); saveTodos(); render(); updateCount();
            }
          });

          actions.appendChild(editBtn);
          actions.appendChild(delBtn);

          li.appendChild(checkbox);
          li.appendChild(textEl);
          li.appendChild(actions);
          todoListEl.appendChild(li);
        });
      }
      updateCount();
    }

    function updateCount(){
      const total = todos.length;
      const remaining = todos.filter(t=>!t.done).length;
      countText.textContent = `${remaining} remaining / ${total} total`;
    }

    function addTask(){
      const val = taskInput.value.trim();
      if (!val) return alert('Please enter a task');
      todos.unshift({ text: val, done:false, created: Date.now() });
      taskInput.value = '';
      saveTodos(); render(); updateCount();
    }

    function startEdit(idx, textEl){
      const old = todos[idx].text;
      const input = document.createElement('input');
      input.type = 'text';
      input.value = old;
      input.style.width = '100%';
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') finishEdit();
        if (e.key === 'Escape') cancelEdit();
      });

      function finishEdit(){
        const v = input.value.trim();
        if (!v) return alert('Task cannot be empty');
        todos[idx].text = v;
        saveTodos(); render();
      }
      function cancelEdit(){
        render();
      }

      // replace text element with input and show save button
      textEl.replaceWith(input);
      input.focus();

      // also provide a quick save after blur
      input.addEventListener('blur', () => {
        // small timeout to allow click on save/delete if needed
        setTimeout(() => { if (document.activeElement !== input) finishEdit(); }, 150);
      });
    }

    // event listeners
    addBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') addTask(); });

    clearCompleted.addEventListener('click', () => {
      if (!todos.some(t => t.done)) return alert('No completed tasks');
      if (confirm('Remove all completed tasks?')) {
        todos = todos.filter(t => !t.done);
        saveTodos(); render(); updateCount();
      }
    });

    clearAll.addEventListener('click', () => {
      if (!todos.length) return;
      if (confirm('Clear all tasks?')) {
        todos = [];
        saveTodos(); render(); updateCount();
      }
    });

    // initial render
    render();