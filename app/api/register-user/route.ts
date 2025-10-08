import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabaseClient';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

export async function POST(request: NextRequest) {
  try {
    // Check if admin client is available for profile creation
    if (!supabaseAdmin) {
      return NextResponse.json(
        { error: 'Server configuration error. Please configure SUPABASE_SERVICE_ROLE_KEY in environment variables.' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { email, password, username, full_name } = body;

    // Required field validation
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // 1. Register user in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError) {
      return NextResponse.json(
        { error: `Auth signup failed: ${authError.message}` },
        { status: 400 }
      );
    }

    if (!authData.user) {
      return NextResponse.json(
        { error: 'User creation failed' },
        { status: 400 }
      );
    }

    // 2. Create profile in profiles table using admin client (bypasses RLS)
    console.log('Creating profile for user:', authData.user.id, 'with email:', authData.user.email);
    
    const profilePayload = {
      id: authData.user.id,
      email: authData.user.email,
      full_name: full_name || username || authData.user.email?.split('@')[0],
      role: 'user',
      avatar_url: null,
      total_simulation_minutes: 0,
      total_simulations: 0,
    };
    
    console.log('Profile payload:', profilePayload);
    
    const { data: profileData, error: profileError } = await supabaseAdmin
      .from('profiles')
      .insert(profilePayload)
      .select()
      .single();

    if (profileError) {
      console.error('Profile creation error:', profileError);
      console.error('Profile error details:', JSON.stringify(profileError, null, 2));
      
      // If profile creation fails, we should consider deleting the auth user to maintain consistency
      try {
        await supabaseAdmin.auth.admin.deleteUser(authData.user.id);
        console.log('Cleaned up auth user due to profile creation failure');
      } catch (cleanupError) {
        console.error('Failed to cleanup auth user:', cleanupError);
      }
      
      return NextResponse.json(
        { error: `Profile creation failed: ${profileError.message}` },
        { status: 400 }
      );
    }

    if (!profileData) {
      console.error('Profile creation returned no data');
      
      // Cleanup auth user
      try {
        await supabaseAdmin.auth.admin.deleteUser(authData.user.id);
        console.log('Cleaned up auth user due to empty profile data');
      } catch (cleanupError) {
        console.error('Failed to cleanup auth user:', cleanupError);
      }
      
      return NextResponse.json(
        { error: 'Profile creation failed: No data returned' },
        { status: 400 }
      );
    }

    console.log('Profile created successfully:', profileData);

    return NextResponse.json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: {
          id: authData.user.id,
          email: authData.user.email,
        },
        profile: profileData,
      },
    });

  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}