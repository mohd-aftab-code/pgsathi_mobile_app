const fs = require('fs');
const path = require('path');

const managerManagePath = path.join(__dirname, 'app', '(manager)', 'manage', '[id]');
const ownerManagePath = path.join(__dirname, 'app', '(owner)', 'manage', '[id]');

const filesToProxy = [
  'rooms.tsx',
  'add-room.tsx',
  'add-tenant.tsx',
  'bills.tsx',
  'payments.tsx',
  'expenses.tsx',
  'mess.tsx',
  'announcements.tsx',
];

// Ensure directories exist
fs.mkdirSync(managerManagePath, { recursive: true });
fs.mkdirSync(path.join(managerManagePath, 'room', '[roomId]'), { recursive: true });

// Proxy root files
filesToProxy.forEach(file => {
  const content = `export { default } from '../../../(owner)/manage/[id]/${file.replace('.tsx', '')}';\n`;
  fs.writeFileSync(path.join(managerManagePath, file), content);
});

// Proxy beds file
const bedsContent = `export { default } from '../../../../../(owner)/manage/[id]/room/[roomId]/beds';\n`;
fs.writeFileSync(path.join(managerManagePath, 'room', '[roomId]', 'beds.tsx'), bedsContent);

console.log('Manager proxy routes created successfully!');
