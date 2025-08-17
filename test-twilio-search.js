/**
 * Test Twilio number search functionality
 * This demonstrates the real Twilio API integration for number assignment
 */

import twilio from 'twilio';

const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

async function testTwilioSearch() {
  console.log('=== Testing Twilio Number Search ===\n');
  
  const testAreaCodes = ['412', '310', '415', '312'];
  
  for (const areaCode of testAreaCodes) {
    try {
      console.log(`Searching area code ${areaCode}...`);
      
      const numbers = await twilioClient.availablePhoneNumbers('US')
        .local
        .list({
          areaCode: parseInt(areaCode),
          smsEnabled: true,
          limit: 3
        });

      if (numbers.length > 0) {
        console.log(`✓ Found ${numbers.length} available numbers:`);
        numbers.forEach((number, index) => {
          console.log(`  ${index + 1}. ${number.phoneNumber} (${number.friendlyName || 'Local'})`);
        });
      } else {
        console.log(`✗ No SMS-enabled numbers available in ${areaCode}`);
      }
      console.log('');
      
    } catch (error) {
      console.log(`✗ Error searching ${areaCode}: ${error.message}\n`);
    }
  }
  
  // Test getting owned numbers
  try {
    console.log('=== Current Twilio Numbers ===');
    const ownedNumbers = await twilioClient.incomingPhoneNumbers.list();
    
    if (ownedNumbers.length > 0) {
      console.log(`You own ${ownedNumbers.length} Twilio number(s):`);
      ownedNumbers.forEach((number, index) => {
        console.log(`  ${index + 1}. ${number.phoneNumber} (SID: ${number.sid})`);
        console.log(`     SMS URL: ${number.smsUrl || 'Not configured'}`);
      });
    } else {
      console.log('No Twilio numbers currently owned');
    }
  } catch (error) {
    console.log(`Error fetching owned numbers: ${error.message}`);
  }
}

testTwilioSearch().catch(console.error);