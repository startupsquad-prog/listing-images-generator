// Quick error checker - run with: node check-errors.js
// This will check common configuration issues

require('dotenv').config({ path: '.env.local' });

console.log('='.repeat(60));
console.log('Configuration Check');
console.log('='.repeat(60));

const checks = [
  {
    name: 'OPENROUTER_API_KEY',
    value: process.env.OPENROUTER_API_KEY,
    required: true,
  },
  {
    name: 'NEXT_PUBLIC_SUPABASE_URL',
    value: process.env.NEXT_PUBLIC_SUPABASE_URL,
    required: true,
  },
  {
    name: 'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    value: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    required: true,
  },
  {
    name: 'SUPABASE_SERVICE_ROLE_KEY',
    value: process.env.SUPABASE_SERVICE_ROLE_KEY,
    required: true,
  },
];

let hasErrors = false;

checks.forEach(({ name, value, required }) => {
  const exists = !!value;
  const status = exists ? '✅' : '❌';
  const displayValue = exists 
    ? (name.includes('KEY') ? `${value.substring(0, 10)}...` : value.substring(0, 50))
    : 'NOT SET';
  
  console.log(`${status} ${name}: ${displayValue}`);
  
  if (required && !exists) {
    hasErrors = true;
    console.log(`   ⚠️  ${name} is required but not set in .env.local`);
  }
});

console.log('='.repeat(60));

if (hasErrors) {
  console.log('❌ Configuration errors found. Please check your .env.local file.');
  process.exit(1);
} else {
  console.log('✅ All required environment variables are set.');
}

