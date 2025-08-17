/**
 * Direct test of the number search functionality to debug the issue
 */
import twilio from 'twilio';

const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

async function testSearch() {
  try {
    console.log('Testing with credentials:');
    console.log('Account SID:', process.env.TWILIO_ACCOUNT_SID?.substring(0, 10) + '...');
    console.log('Auth Token exists:', !!process.env.TWILIO_AUTH_TOKEN);
    
    const searchOptions = { 
      areaCode: 412, 
      smsEnabled: true, 
      limit: 5 
    };
    
    console.log('\nSearching with options:', searchOptions);
    
    const numbers = await client.availablePhoneNumbers('US').local.list(searchOptions);
    
    console.log(`\nFound ${numbers.length} numbers:`);
    numbers.forEach((number, i) => {
      console.log(`${i + 1}. ${number.phoneNumber} - ${number.locality || 'Local'}, ${number.region}`);
    });
    
    // Test the exact formatting used in the app
    const formattedNumbers = numbers.slice(0, 3).map(number => ({
      phoneNumber: number.phoneNumber,
      friendlyName: number.phoneNumber.replace(/^\+1(\d{3})(\d{3})(\d{4})$/, '($1) $2-$3'),
      locality: number.locality || 'Local Area',
      region: number.region || 'US'
    }));
    
    console.log('\nFormatted for app:', JSON.stringify(formattedNumbers, null, 2));
    
  } catch (error) {
    console.error('Error:', error.message);
    console.error('Status:', error.status);
    console.error('Details:', error.details);
  }
}

testSearch();