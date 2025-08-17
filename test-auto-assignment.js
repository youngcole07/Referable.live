// Test script for auto-assignment of local Twilio numbers
// This demonstrates the SMS infrastructure's auto-assignment feature

const testAutoAssignment = async () => {
  console.log('Testing auto-assignment of local Twilio numbers...\n');

  // Test scenarios
  const testCases = [
    {
      name: 'Pittsburgh Business',
      preferredAreaCode: '412',
      businessZipCode: '15201',
      description: 'Business wants local Pittsburgh number'
    },
    {
      name: 'Los Angeles Business', 
      preferredAreaCode: '310',
      businessZipCode: '90210',
      description: 'Business wants Beverly Hills area number'
    },
    {
      name: 'ZIP Code Only',
      businessZipCode: '60601',
      description: 'Chicago business, no preferred area code'
    },
    {
      name: 'Area Code Only',
      preferredAreaCode: '415',
      description: 'San Francisco business, no ZIP provided'
    },
    {
      name: 'No Preferences',
      description: 'Business with no location preferences (fallback)'
    }
  ];

  for (const testCase of testCases) {
    console.log(`\n--- ${testCase.name} ---`);
    console.log(`Description: ${testCase.description}`);
    
    const payload = {};
    if (testCase.preferredAreaCode) payload.preferredAreaCode = testCase.preferredAreaCode;
    if (testCase.businessZipCode) payload.businessZipCode = testCase.businessZipCode;

    try {
      console.log('Request payload:', JSON.stringify(payload, null, 2));
      
      const response = await fetch('/api/sms/assign-local-number', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();
      
      if (response.ok) {
        console.log('✅ Success!');
        console.log(`📞 Assigned: ${result.phoneNumber}`);
        console.log(`🏠 Area Code: ${result.areaCode}`);
        console.log(`🔄 Fallback Used: ${result.fallbackUsed ? 'Yes' : 'No'}`);
        console.log(`💬 Message: ${result.message}`);
      } else {
        console.log('❌ Error:', result.error);
      }
    } catch (error) {
      console.log('❌ Request failed:', error.message);
    }
  }

  console.log('\n=== Test Summary ===');
  console.log('Auto-assignment feature tests completed.');
  console.log('The system should:');
  console.log('1. Try preferred area code first');
  console.log('2. Fall back to ZIP-based area codes');
  console.log('3. Use any available US number as final fallback');
  console.log('4. Update business record with assigned number');
  console.log('5. Set up webhook URL for SMS reception');
};

// Export for use in browser console or Node.js
if (typeof window !== 'undefined') {
  window.testAutoAssignment = testAutoAssignment;
} else {
  module.exports = { testAutoAssignment };
}