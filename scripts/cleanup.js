#!/usr/bin/env node

const { exec } = require('child_process');
const port = process.env.PORT || 3000;

console.log(`🧹 Cleaning up processes on port ${port}...`);

// Kill processes using the port
exec(`lsof -ti:${port}`, (error, stdout, stderr) => {
  if (stdout.trim()) {
    const pids = stdout.trim().split('\n');
    console.log(`Found processes using port ${port}: ${pids.join(', ')}`);
    
    pids.forEach(pid => {
      exec(`kill -9 ${pid}`, (killError) => {
        if (killError) {
          console.log(`❌ Failed to kill process ${pid}: ${killError.message}`);
        } else {
          console.log(`✅ Killed process ${pid}`);
        }
      });
    });
  } else {
    console.log(`✅ Port ${port} is free`);
  }
});

// Also kill any nodemon/ts-node processes
exec('pkill -f "nodemon.*ts-node"', (error) => {
  if (error && error.code !== 1) { // 1 means no processes found
    console.log(`❌ Error killing nodemon processes: ${error.message}`);
  } else {
    console.log('✅ Cleaned up nodemon processes');
  }
});

exec('pkill -f "ts-node.*www.ts"', (error) => {
  if (error && error.code !== 1) {
    console.log(`❌ Error killing ts-node processes: ${error.message}`);
  } else {
    console.log('✅ Cleaned up ts-node processes');
  }
});
