import fetch from 'node-fetch';

// Test login dengan akun yang sudah dibuat
async function testLogin() {
  const accounts = [
    {
      name: 'Admin',
      email: 'admin@fullsnake.com',
      password: 'admin123'
    },
    {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123'
    },
    {
      name: 'Jane Smith',
      email: 'jane@example.com',
      password: 'password123'
    },
    {
      name: 'Bob Wilson',
      email: 'bob@example.com',
      password: 'password123'
    }
  ];

  console.log('🧪 Testing Login with Created Accounts');
  console.log('=====================================\n');

  for (const account of accounts) {
    try {
      console.log(`🔐 Testing login for: ${account.name}`);
      
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: account.email,
          password: account.password
        })
      });

      const data = await response.json();

      if (data.success) {
        console.log(`✅ Login successful!`);
        console.log(`   User: ${data.user.firstName} ${data.user.lastName}`);
        console.log(`   Role: ${data.user.role}`);
        console.log(`   Token: ${data.token.substring(0, 20)}...`);
      } else {
        console.log(`❌ Login failed: ${data.message}`);
      }

    } catch (error) {
      console.log(`❌ Error: ${error.message}`);
    }

    console.log('');
  }

  console.log('🎉 Login testing completed!');
}

// Jalankan test
testLogin();
