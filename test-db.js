// Test script untuk menguji koneksi database dan fungsi penyimpanan dokumen
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ffnayhbeaokiyfrmloum.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZmbmF5aGJlYW9raXlmcm1sb3VtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY3MzQ3MTksImV4cCI6MjA3MjMxMDcxOX0.285YnX8MN1n5IXkTkMmZ4PM8KHF-M8gTj_Lnl0N6nVA';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testDatabaseConnection() {
  console.log('Testing database connection...');
  
  try {
    // Test 1: Check if we can connect to Supabase
    const { data: { user } } = await supabase.auth.getUser();
    console.log('✅ Supabase connection successful');
    
    // Test 2: Check documents table structure
    const { data, error } = await supabase
      .from('documents')
      .select('*')
      .limit(1);
    
    // Test 2.1: Get actual table columns by trying to select with specific columns
    const { data: columnTest, error: columnError } = await supabase
      .from('documents')
      .select('id, user_id, title, type, file_url, created_at')
      .limit(1);
    
    if (!columnError) {
      console.log('✅ Old schema columns (title, type, file_url) exist');
    } else {
      console.log('❌ Old schema columns test failed:', columnError.message);
    }
    
    // Test 2.2: Try new schema columns
    const { data: newColumnTest, error: newColumnError } = await supabase
      .from('documents')
      .select('id, user_id, name, document_number, category, issue_date')
      .limit(1);
    
    if (!newColumnError) {
      console.log('✅ New schema columns (name, document_number, category) exist');
    } else {
      console.log('❌ New schema columns test failed:', newColumnError.message);
    }
    
    if (error) {
      console.error('❌ Documents table error:', error.message);
      console.log('Error details:', error);
      
      // Check if it's a table structure issue
      if (error.message.includes('column') || error.message.includes('does not exist')) {
        console.log('🔍 This appears to be a table structure issue.');
        console.log('The documents table schema may not match the application expectations.');
      }
    } else {
      console.log('✅ Documents table accessible');
      console.log('Sample data structure:', data);
    }
    
    // Test 3: Try to describe the table structure
    const { data: tableInfo, error: tableError } = await supabase
      .rpc('get_table_columns', { table_name: 'documents' })
      .single();
    
    if (tableError) {
      console.log('ℹ️  Could not get table structure info:', tableError.message);
    } else {
      console.log('📋 Table structure:', tableInfo);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Test document creation
async function testDocumentCreation() {
  console.log('\nTesting document creation...');
  
  const testDocument = {
    user_id: '00000000-0000-0000-0000-000000000000', // Test user ID
    title: 'Test Document',
    type: 'KTP',
    extracted_data: {
      document_number: 'TEST123',
      issue_date: new Date().toISOString(),
      expiry_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
      issuer: 'Test Issuer',
      notes: 'Test document for debugging'
    }
  };
  
  try {
    const { data, error } = await supabase
      .from('documents')
      .insert(testDocument)
      .select()
      .single();
    
    if (error) {
      console.error('❌ Document creation failed:', error.message);
      console.log('Error details:', error);
      
      // Analyze the error
      if (error.message.includes('column')) {
        console.log('🔍 Column mismatch detected. Expected columns may not exist in the database.');
      }
      if (error.message.includes('violates')) {
        console.log('🔍 Constraint violation. Check foreign key relationships or data types.');
      }
    } else {
      console.log('✅ Document created successfully:', data);
      console.log('   Title:', data.title);
      console.log('   Type:', data.type);
      console.log('   Extracted data:', data.extracted_data);
      
      // Clean up - delete the test document
      await supabase.from('documents').delete().eq('id', data.id);
      console.log('🧹 Test document cleaned up');
    }
  } catch (error) {
    console.error('❌ Unexpected error:', error);
  }
}

// Run tests
async function runTests() {
  console.log('🚀 Starting database tests...\n');
  await testDatabaseConnection();
  await testDocumentCreation();
  console.log('\n✨ Tests completed!');
}

runTests().catch(console.error);