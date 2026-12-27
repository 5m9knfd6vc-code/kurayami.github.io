const express = require('express');
const fs = require('node:fs');
const path = require('node:path');
const app = express();
const file = path.join(__dirname, 'data', 'feedback.json');

function readFeedback() {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

app.use(express.json({limit: '32kb'}));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/feedback', (req, res) => {
  res.json(readFeedback().map(({name, comment, createdAt}) => ({name, comment, createdAt})));
});

app.post('/api/feedback', (req, res) => {
  const {name, email, comment} = req.body || {};
  if (![name, email, comment].every(value => typeof value === 'string' && value.trim())) {
    return res.status(400).json({message: 'Заполни все поля.'});
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return res.status(400).json({message: 'Проверь адрес электронной почты.'});
  }
  const items = readFeedback();
  items.push({name: name.trim(), email: email.trim(), comment: comment.trim(), createdAt: new Date().toISOString()});
  fs.writeFileSync(file + '.tmp', JSON.stringify(items, null, 2));
  fs.renameSync(file + '.tmp', file);
  res.status(201).json({message: 'Спасибо! Отзыв сохранён.'});
});

app.use((err, req, res, next) => {
  res.status(err.status || 500).json({message: 'Не удалось обработать запрос.'});
});

app.listen(process.env.PORT || 3000, 'localhost');
