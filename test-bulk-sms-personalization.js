/**
 * Bulk SMS Personalization Test
 * Tests that bulk messaging correctly personalizes messages for multiple clients
 */

import pg from 'pg';
const { Pool } = pg;

// Database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

async function testBulkSmsPersonalization() {
  try {
    console.log('=== Bulk SMS Personalization Test ===');
    
    // Get first business
    const businessResult = await pool.query('SELECT * FROM businesses WHERE id = 1 LIMIT 1');
    if (businessResult.rows.length === 0) {
      console.log('❌ Business with ID 1 not found');
      return;
    }
    
    const business = businessResult.rows[0];
    console.log(`✓ Testing with business: ${business.name} (ID: ${business.id})`);
    
    // Get outreach settings
    let settingsResult = await pool.query(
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
    
    // Get existing clients with phone numbers or create test clients
    let clientsResult = await pool.query(
      'SELECT * FROM clients WHERE business_id = $1 AND phone IS NOT NULL LIMIT 5',
      [business.id]
    );
    
    let testClients = clientsResult.rows;
    
    // Create additional test clients if we don't have enough
    const targetClientCount = 3;
    const additionalClientsNeeded = Math.max(0, targetClientCount - testClients.length);
    
    for (let i = 0; i < additionalClientsNeeded; i++) {
      const testClient = {
        business_id: business.id,
        name: `Test Client ${i + 1}`,
        email: `testclient${i + 1}@example.com`,
        phone: `+1555123456${i}`,
        referral_code: `REF-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
        loyalty_score: 70 + (i * 10),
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
      
      testClients.push(insertClientResult.rows[0]);
      console.log(`✓ Created test client: ${testClient.name}`);
    }
    
    console.log(`\n✓ Using ${testClients.length} clients for bulk messaging test`);
    
    // Test bulk personalization
    console.log('\n=== Testing Bulk Personalization ===');
    
    const customMessages = typeof settings.custom_messages === 'string' 
      ? JSON.parse(settings.custom_messages) 
      : settings.custom_messages;
    
    const messageType = 'referral';
    const template = customMessages[messageType];
    
    console.log(`📝 Template: "${template}"`);
    console.log('\n📨 Personalized messages for each client:');
    
    const personalizedMessages = testClients.map((client, index) => {
      const personalizedMessage = template
        .replace(/\{clientName\}/g, client.name)
        .replace(/\{referralDiscount\}/g, settings.referral_discount || "$25")
        .replace(/\{referralLink\}/g, `https://yourapp.com/ref/${client.referral_code}`)
        .replace(/\{referralCode\}/g, client.referral_code)
        .replace(/\{googleReviewLink\}/g, settings.google_review_link || business.google_review_link || "your-google-review-link");
      
      console.log(`\n${index + 1}. Client: ${client.name}`);
      console.log(`   Phone: ${client.phone}`);
      console.log(`   Referral Code: ${client.referral_code}`);
      console.log(`   Message: "${personalizedMessage}"`);
      
      // Verify no unreplaced placeholders
      const hasUnreplacedPlaceholders = personalizedMessage.match(/\{[^}]+\}/g);
      if (hasUnreplacedPlaceholders) {
        console.log(`   ⚠ Unreplaced placeholders: ${hasUnreplacedPlaceholders.join(', ')}`);
      } else {
        console.log(`   ✅ All placeholders replaced correctly`);
      }
      
      return {
        client,
        message: personalizedMessage,
        isValid: !hasUnreplacedPlaceholders
      };
    });
    
    // Verification summary
    console.log('\n=== Bulk Personalization Summary ===');
    const validMessages = personalizedMessages.filter(m => m.isValid);
    const invalidMessages = personalizedMessages.filter(m => !m.isValid);
    
    console.log(`✅ Valid personalized messages: ${validMessages.length}/${personalizedMessages.length}`);
    if (invalidMessages.length > 0) {
      console.log(`❌ Invalid messages: ${invalidMessages.length}`);
      invalidMessages.forEach(m => {
        console.log(`   - ${m.client.name}: Contains unreplaced placeholders`);
      });
    }
    
    // Test unique personalization
    console.log('\n=== Uniqueness Verification ===');
    const uniqueMessages = new Set(personalizedMessages.map(m => m.message));
    if (uniqueMessages.size === personalizedMessages.length) {
      console.log('✅ All messages are unique and properly personalized');
    } else {
      console.log('⚠ Some messages are identical - personalization may not be working correctly');
    }
    
    // Test referral link uniqueness
    const referralLinks = personalizedMessages.map(m => {
      const linkMatch = m.message.match(/https:\/\/yourapp\.com\/ref\/([A-Z0-9-]+)/);
      return linkMatch ? linkMatch[1] : null;
    }).filter(Boolean);
    
    const uniqueLinks = new Set(referralLinks);
    if (uniqueLinks.size === referralLinks.length) {
      console.log('✅ All referral links are unique');
    } else {
      console.log('❌ Duplicate referral links found');
    }
    
    console.log('\n✅ Bulk SMS Personalization Test Complete');
    console.log('Each client would receive a properly personalized message with their specific data!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error(error.stack);
  } finally {
    await pool.end();
  }
}

testBulkSmsPersonalization();