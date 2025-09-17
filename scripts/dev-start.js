#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');

// Load environment variables first
require('dotenv').config();

console.log('🚀 Starting development server...');
console.log('📁 Working directory:', process.cwd());
console.log('🔑 Environment check:');
console.log('  KOMBO_API_KEY:', process.env.KOMBO_API_KEY ? '✅ Set' : '❌ Missing');
console.log('  KOMBO_INTEGRATION_ID:', process.env.KOMBO_INTEGRATION_ID ? '✅ Set' : '❌ Missing');
console.log('  PORT:', process.env.PORT || '3000');

// Start nodemon with ts-node
const nodemon = spawn('npx', ['nodemon', '--exec', 'ts-node --files ./src/bin/www.ts'], {
  stdio: 'inherit',
  env: { ...process.env },
  shell: true
});

nodemon.on('error', (error) => {
  console.error('❌ Failed to start nodemon:', error);
  process.exit(1);
});

nodemon.on('close', (code) => {
  console.log(`📴 Nodemon exited with code ${code}`);
  process.exit(code);
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down gracefully...');
  nodemon.kill('SIGINT');
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Shutting down gracefully...');
  nodemon.kill('SIGTERM');
});
