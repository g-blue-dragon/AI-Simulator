import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabaseClient';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

export async function GET(request: NextRequest) {
  try {
    if (!supabaseAdmin) {
      return NextResponse.json({
        error: 'Admin client not available'
      }, { status: 500 });
    }

    // Test 1: Check if we can read from profiles table
    const { data: profilesData, error: profilesError } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .limit(5);

    // Test 2: Check table schema/permissions with a simple query
    const { data: countData, error: countError } = await supabaseAdmin
      .from('profiles')
      .select('*', { count: 'exact', head: true });

    // Test 3: Try to insert a test record (we'll delete it immediately)
    const testId = '00000000-0000-0000-0000-000000000001';
    const { data: testInsert, error: insertError } = await supabaseAdmin
      .from('profiles')
      .insert({
        id: testId,
        email: 'test@example.com',
        full_name: 'Test User',
        role: 'user',
        avatar_url: null,
        total_simulation_minutes: 0,
        total_simulations: 0,
      })
      .select()
      .single();

    // Clean up test record
    if (testInsert) {
      await supabaseAdmin
        .from('profiles')
        .delete()
        .eq('id', testId);
    }

    return NextResponse.json({
      success: true,
      tests: {
        profilesRead: {
          success: !profilesError,
          error: profilesError?.message,
          count: profilesData?.length || 0
        },
        profilesCount: {
          success: !countError,
          error: countError?.message,
          count: countData?.length || 0
        },
        profilesInsert: {
          success: !insertError,
          error: insertError?.message,
          data: testInsert ? 'Test insert successful' : 'Test insert failed'
        }
      },
      adminClientAvailable: !!supabaseAdmin,
      serviceKeyConfigured: !!process.env.SUPABASE_SERVICE_ROLE_KEY
    });

  } catch (error) {
    console.error('Debug test error:', error);
    return NextResponse.json({
      error: 'Debug test failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}