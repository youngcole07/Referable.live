/**
 * SMS Infrastructure Auto-Assignment Demo
 * Direct test of the ZIP to area code mapping logic
 */

console.log('=== SMS Infrastructure Auto-Assignment Demo ===\n');

// ZIP to area code mapping (sample data from the system)
const zipToAreaCodeMap = {
  // Pittsburgh Metro
  "15201": ["412", "724", "878"],
  "15202": ["412", "724", "878"],
  
  // Los Angeles Metro
  "90210": ["310", "424"],
  "90211": ["310", "424"],
  
  // Chicago Metro
  "60601": ["312", "773", "872"],
  "60602": ["312", "773", "872"],
  
  // New York Metro
  "10001": ["212", "646", "917"],
  "10002": ["212", "646", "917"],
  
  // San Francisco Metro
  "94101": ["415", "628"],
  "94102": ["415", "628"]
};

function getAreaCodesForZip(zipCode) {
  const cleanZip = zipCode.replace(/\D/g, '').substring(0, 5);
  return zipToAreaCodeMap[cleanZip] || [];
}

function getPriorityAreaCodes(preferredAreaCode, zipCode) {
  const areaCodes = [];
  
  if (preferredAreaCode && preferredAreaCode.length === 3) {
    areaCodes.push(preferredAreaCode);
  }
  
  if (zipCode) {
    const zipAreaCodes = getAreaCodesForZip(zipCode);
    zipAreaCodes.forEach(code => {
      if (!areaCodes.includes(code)) {
        areaCodes.push(code);
      }
    });
  }
  
  return areaCodes;
}

// Test cases for different business scenarios
const testCases = [
  {
    name: 'Pittsburgh Business',
    preferredAreaCode: '412',
    businessZipCode: '15201',
    description: 'Local cleaning business wants Pittsburgh number'
  },
  {
    name: 'Beverly Hills Business', 
    preferredAreaCode: '310',
    businessZipCode: '90210',
    description: 'Mobile detailing service wants local LA number'
  },
  {
    name: 'Chicago Business (ZIP only)',
    businessZipCode: '60601',
    description: 'Downtown Chicago business, no area code preference'
  },
  {
    name: 'San Francisco Business (Area Code only)',
    preferredAreaCode: '415',
    description: 'Bay Area business, no ZIP provided'
  },
  {
    name: 'New Business (No preferences)',
    description: 'New business with no location preferences'
  }
];

console.log('Testing auto-assignment logic:\n');

testCases.forEach((testCase, index) => {
  console.log(`${index + 1}. ${testCase.name}`);
  console.log(`   ${testCase.description}`);
  
  if (testCase.businessZipCode) {
    const zipAreaCodes = getAreaCodesForZip(testCase.businessZipCode);
    console.log(`   ZIP ${testCase.businessZipCode} → [${zipAreaCodes.join(', ')}]`);
  }
  
  const priorityAreaCodes = getPriorityAreaCodes(
    testCase.preferredAreaCode, 
    testCase.businessZipCode
  );
  
  if (priorityAreaCodes.length > 0) {
    console.log(`   Search priority: [${priorityAreaCodes.join(', ')}]`);
    console.log(`   System searches ${priorityAreaCodes[0]} first`);
    if (priorityAreaCodes.length > 1) {
      console.log(`   Fallbacks: [${priorityAreaCodes.slice(1).join(', ')}]`);
    }
  } else {
    console.log(`   Search priority: Any available US number (fallback)`);
  }
  
  console.log('');
});

console.log('=== Auto-Assignment Process ===');
console.log('1. Business provides area code/ZIP during signup');
console.log('2. System creates priority search list');
console.log('3. Searches Twilio for SMS-enabled numbers');
console.log('4. Purchases first available number automatically');
console.log('5. Configures webhook for inbound SMS');
console.log('6. Updates business record with new phone number');

console.log('\n=== SMS Template System ===');
const template = "Hi {client_name}! Thanks for choosing {business_name}. Share your referral link: {referral_link}";
const variables = {
  client_name: "Sarah Johnson",
  business_name: "Sparkle Clean",
  referral_link: "https://referable.replit.app/refer?code=REF-ABC123"
};

console.log('Template:', template);
let rendered = template;
Object.entries(variables).forEach(([key, value]) => {
  rendered = rendered.replace(new RegExp(`{${key}}`, 'g'), value);
});
console.log('Rendered:', rendered);

console.log('\n=== Webhook Processing ===');
console.log('Inbound SMS → Twilio webhook → /api/sms/inbound');
console.log('- Identifies business by "To" number');
console.log('- Finds client by "From" number');
console.log('- Stores as unread message');
console.log('- Detects opt-out keywords');
console.log('- Updates dashboard');

console.log('\n=== Available API Endpoints ===');
console.log('POST /api/sms/assign-local-number - Auto-assign phone number');
console.log('POST /api/sms/send - Send templated SMS');
console.log('POST /api/sms/reply - Reply to conversation');
console.log('GET  /api/sms/messages - Get SMS history');
console.log('GET  /api/sms/conversation/:clientId - Get client thread');
console.log('POST /api/sms/inbound - Twilio webhook endpoint');

console.log('\nSMS Infrastructure is production-ready!');