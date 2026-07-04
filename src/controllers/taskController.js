let tasks = [];
let currentId = 1;

const findTaskIndex = (id) => tasks.findIndex((task) => task.id === id);

export const getTasks = (req, res) => {
  res.status(200).json(tasks);
};

export const getTaskById = (req, res, next) => {
  const id = Number(req.params.id);

  if (Number.isNaN(id)) {
    const error = new Error('Invalid task id');
    error.statusCode = 400;
    return next(error);
  }

  const task = tasks.find((item) => item.id === id);

  if (!task) {
    const error = new Error('Task not found');
    error.statusCode = 404;
    return next(error);
  }

  res.status(200).json(task);
};

export const createTask = (req, res, next) => {
  const { text } = req.body;

  if (typeof text !== 'string' || text.trim() === '') {
    const error = new Error('Task text is required');
    error.statusCode = 400;
    return next(error);
  }

  const newTask = {
    id: currentId++,
    text: text.trim(),
    completed: false,
    createdAt: new Date().toISOString()
  };

  tasks.push(newTask);
  res.status(201).json(newTask);
};

export const updateTask = (req, res, next) => {
  const id = Number(req.params.id);

  if (Number.isNaN(id)) {
    const error = new Error('Invalid task id');
    error.statusCode = 400;
    return next(error);
  }

  const taskIndex = findTaskIndex(id);

  if (taskIndex === -1) {
    const error = new Error('Task not found');
    error.statusCode = 404;
    return next(error);
  }

  const { text, completed } = req.body;
  const updatedTask = {
    ...tasks[taskIndex],
    text: typeof text === 'string' && text.trim() !== '' ? text.trim() : tasks[taskIndex].text,
    completed: typeof completed === 'boolean' ? completed : tasks[taskIndex].completed
  };

  tasks[taskIndex] = updatedTask;
  res.status(200).json(updatedTask);
};

export const deleteTask = (req, res, next) => {
  const id = Number(req.params.id);

  if (Number.isNaN(id)) {
    const error = new Error('Invalid task id');
    error.statusCode = 400;
    return next(error);
  }

  const initialLength = tasks.length;
  tasks = tasks.filter((task) => task.id !== id);

  if (tasks.length === initialLength) {
    const error = new Error('Task not found');
    error.statusCode = 404;
    return next(error);
  }

  res.status(204).send();
};
