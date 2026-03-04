// 引入 Vercel Postgres SDK
const { sql } = require('@vercel/postgres');
// 加载环境变量（本地测试用）
require('dotenv').config();

/**
 * 通用 SQL 执行方法（和之前的 query 方法用法一致，前端无感知）
 * @param {string} sqlStr - SQL 语句
 * @param {Array} params - SQL 参数（防注入）
 * @returns {Array} 查询结果
 */
async function query(sqlStr, params = []) {
  try {
    // 执行 SQL 并返回结果（rows 是核心数据）
    const result = await sql.query(sqlStr, params);
    return result.rows;
  } catch (error) {
    console.error('SQL 执行失败：', error.message, 'SQL：', sqlStr);
    throw error; // 抛出错误，让接口层处理
  }
}

// 测试连接（本地运行时验证）
async function testConnection() {
  try {
    await sql`SELECT 1`; // Postgres 特色写法，等价于 SELECT 1
    console.log('Vercel Postgres 连接成功！');
  } catch (error) {
    console.warn('本地未配置 Vercel Postgres 环境变量，跳过连接测试（部署到 Vercel 后自动生效）：', error.message);
  }
}

// 初始化测试
testConnection();

// 导出通用查询方法（接口层调用）
module.exports = { query };