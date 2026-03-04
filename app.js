// app.js
const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { query } = require('./db/index');

const app = express();
const port = process.env.PORT || 3000;

// 中间件配置（不变）
app.use(cors());
app.use(express.json());

// 示例 1：测试接口（无数据库）
app.get('/api/test', (req, res) => {
  res.json({
    code: 200,
    msg: '后端接口正常',
    data: { name: '测试数据' }
  });
});

// 示例 2：初始化用户表（首次部署时调用一次即可）
app.get('/api/init-table', async (req, res) => {
  try {
    // Postgres 创建表语法（和 MySQL 差异：自增主键用 SERIAL，没有 VARCHAR 长度限制也可）
    const createTableSql = `
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR NOT NULL UNIQUE,
        password VARCHAR NOT NULL,
        name VARCHAR NOT NULL
      );
    `;
    // 插入测试数据（避免重复插入）
    const insertDataSql = `
      INSERT INTO users (username, password, name) 
      VALUES ('test', '123456', '测试用户')
      ON CONFLICT (username) DO NOTHING;
    `;

    await query(createTableSql);
    await query(insertDataSql);

    res.json({
      code: 200,
      msg: '用户表初始化成功',
      data: null
    });
  } catch (error) {
    res.json({
      code: 500,
      msg: '表初始化失败：' + error.message,
      data: null
    });
  }
});

// 示例 3：用户登录接口（对接 Postgres）
app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    // Postgres 的参数占位符和 MySQL 一样用 ?
    const sql = 'SELECT id, name FROM users WHERE username = ? AND password = ?';
    const users = await query(sql, [username, password]);

    if (users.length > 0) {
      res.json({
        code: 200,
        msg: '登录成功',
        data: {
          token: `token-${users[0].id}`, // 模拟 token
          userInfo: { name: users[0].name, id: users[0].id }
        }
      });
    } else {
      res.json({
        code: 401,
        msg: '用户名或密码错误',
        data: null
      });
    }
  } catch (error) {
    res.json({
      code: 500,
      msg: '服务器错误：' + error.message,
      data: null
    });
  }
});

// 启动服务器
app.listen(port, () => {
  console.log(`后端服务运行在：http://localhost:${port}`);
});

// 兼容 Vercel 部署（必须保留）
module.exports = app;