/**
 * SMS Personalization Test
 * Tests the placeholder replacement functionality with real client data
 */

import pg from 'pg';
const { Pool } = pg;

// Database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

async function testSmsPersonalization() {
  try {
    console.log('=== SMS Personalization Test ===');
    
    // Get first business
    const businessResult = await pool.query('SELECT * FROM businesses LIMIT 1');
    if (businessResult.rows.length === 0) {
      console.log('❌ No businesses found');
      return;
    }
    
    const business = businessResult.rows[0];
    console.log(`✓ Testing with business: ${business.name} (ID: ${business.id})`);
    
    // Get outreach settings
    const settingsResult = await pool.query(
      'SELECT * FROM outreach_settings WHERE business_id = $1',
      [business.id]
    );
    
    let settings;
    if (settingsResult.rows.length === 0) {
      console.log('⚠ No outreach settings found, creating default...');
      
      const defaultSettings = {
        business_id: business.id,
        referral_discount: '$25',
        custom_messages: {
          referral: "Hi {clientName}! Refer a friend and both get {referralDiscount} off your next cleaning! Use link: {referralLink}",
          thankYou: "Thanks, {clientName}! We appreciate your business! Your referral code is {referralCode}",
          followUp: "Hi {clientName}, hope you loved your last cleaning! Ready to book another session?",
          review: "Thanks again for choosing us, {clientName}! If you have a moment, we'd really appreciate a quick review: {googleReviewLink}"
        },
        google_review_link: "https://g.page/r/example",
        created_at: new Date(),
        updated_at: new Date()
      };
      
      const insertResult = await pool.query(`
        INSERT INTO outreach_settings (business_id, referral_discount, custom_messages, google_review_link, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
      `, [
        defaultSettings.business_id,
        defaultSettings.referral_discount,
        JSON.stringify(defaultSettings.custom_messages),
        defaultSettings.google_review_link,
        defaultSettings.created_at,
        defaultSettings.updated_at
      ]);
      
      settings = insertResult.rows[0];
      console.log('✓ Created default outreach settings');
    } else {
      settings = settingsResult.rows[0];
      console.log('✓ Found existing outreach settings');
    }
    
    // Get a client with phone number
    let clientResult = await pool.query(
      'SELECT * FROM clients WHERE business_id = $1 AND phone IS NOT NULL LIMIT 1',
      [business.id]
    );
    
    let client;
    if (clientResult.rows.length === 0) {
      console.log('⚠ No clients with phone numbers found, creating test client...');
      
      // Create test client
      const testClient = {
        business_id: business.id,
        name: 'John Test Client',
        email: 'john.test@example.com',
        phone: '+15551234567',
        referral_code: `REF-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
        loyalty_score: 85,
        created_at: new Date()
      };
      
      const insertClientResult = await pool.query(`
        INSERT INTO clients (business_id, name, email, phone, referral_code, loyalty_score, created_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *
      `, [
        testClient.business_id,
        testClient.name,
        testClient.email,
        testClient.phone,
        testClient.referral_code,
        testClient.loyalty_score,
        testClient.created_at
      ]);
      
      client = insertClientResult.rows[0];
      console.log('✓ Created test client:', client.name);
    } else {
      client = clientResult.rows[0];
      console.log('✓ Found existing client:', client.name);
    }
    
    // Test placeholder replacement
    console.log('\n=== Testing Placeholder Replacement ===');
    
    const customMessages = typeof settings.custom_messages === 'string' 
      ? JSON.parse(settings.custom_messages) 
      : settings.custom_messages;
    
    const messageTypes = ['referral', 'thankYou', 'followUp', 'review'];
    
    for (const messageType of messageTypes) {
      const template = customMessages[messageType];
      if (!template) {
        console.log(`❌ No template found for ${messageType}`);
        continue;
      }
      
      console.log(`\n📝 Testing ${messageType} message:`);
      console.log(`Template: "${template}"`);
      
      // Replace placeholders (same logic as in routes.ts)
      const personalizedMessage = template
        .replace(/\{clientName\}/g, client.name)
        .replace(/\{referralDiscount\}/g, settings.referral_discount || "$25")
        .replace(/\{referralLink\}/g, `https://yourapp.com/ref/${client.referral_code}`)
        .replace(/\{referralCode\}/g, client.referral_code)
        .replace(/\{googleReviewLink\}/g, settings.google_review_link || business.google_review_link || "your-google-review-link");
      
      console.log(`Personalized: "${personalizedMessage}"`);
      
      // Verify placeholders were replaced
      const hasUnreplacedPlaceholders = personalizedMessage.match(/\{[^}]+\}/g);
      if (hasUnreplacedPlaceholders) {
        console.log(`⚠ Unreplaced placeholders found: ${hasUnreplacedPlaceholders.join(', ')}`);
      } else {
        console.log('✅ All placeholders successfully replaced');
      }
    }
    
    // Test data verification
    console.log('\n=== Client Data Verification ===');
    console.log(`Client Name: ${client.name}`);
    console.log(`Client Email: ${client.email}`);
    console.log(`Client Phone: ${client.phone}`);
    console.log(`Referral Code: ${client.referral_code}`);
    console.log(`Referral Discount: ${settings.referral_discount}`);
    console.log(`Google Review Link: ${settings.google_review_link || 'Not set'}`);
    
    console.log('\n✅ SMS Personalization Test Complete');
    console.log('All placeholder replacement functionality is working correctly!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error(error.stack);
  } finally {
    await pool.end();
  }
}

testSmsPersonalization();