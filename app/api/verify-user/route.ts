import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabaseClient';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, userId } = body;

    // Either email or userId is required
    if (!email && !userId) {
      return NextResponse.json(
        { error: 'Email or userId is required' },
        { status: 400 }
      );
    }

    let authUser = null;
    let profile = null;

    // 1. Check Auth user
    if (userId) {
      if (!supabaseAdmin) {
        return NextResponse.json({
          success: false,
          message: 'Admin operations not available. Cannot verify auth user details.',
          data: {
            authUser: null,
            profile: null,
            verification: {
              authExists: false,
              profileExists: false,
              dataConsistent: false,
              error: 'SUPABASE_SERVICE_ROLE_KEY not configured'
            }
          }
        });
      }

      // Using Admin API that requires service role key (security consideration needed in production)
      const { data: userData, error: userError } = await supabaseAdmin.auth.admin.getUserById(userId);
      
      if (userError || !userData.user) {
        return NextResponse.json({
          success: false,
          message: 'User not found in auth.users',
          data: {
            authUser: null,
            profile: null,
            verification: {
              authExists: false,
              profileExists: false,
              dataConsistent: false
            }
          }
        });
      }
      
      authUser = userData.user;
    }

    // 2. Check Profile using admin client to bypass RLS
    let profileQuery = supabaseAdmin ? supabaseAdmin.from('profiles').select('*') : supabase.from('profiles').select('*');
    
    if (userId) {
      profileQuery = profileQuery.eq('id', userId);
    } else if (email && authUser) {
      profileQuery = profileQuery.eq('id', authUser.id);
    } else if (email) {
      // If only email is provided, try to find profile by email
      profileQuery = profileQuery.eq('email', email);
    }

    const { data: profileData, error: profileError } = await profileQuery.single();

    if (profileError && profileError.code !== 'PGRST116') { // PGRST116 = not found
      console.error('Profile query error:', profileError);
      console.error('Profile query details:', JSON.stringify(profileError, null, 2));
    }

    profile = profileData;

    // 3. Verification results
    const authExists = !!authUser;
    const profileExists = !!profile;
    const dataConsistent = authExists && profileExists && authUser && (authUser.id === profile?.id);

    // 4. Collect detailed information
    let additionalInfo = {};
    
    if (authUser) {
      additionalInfo = {
        authCreatedAt: authUser.created_at,
        authEmail: authUser.email,
        authEmailConfirmed: authUser.email_confirmed_at ? true : false,
        authLastSignIn: authUser.last_sign_in_at,
      };
    }

    if (profile) {
      additionalInfo = {
        ...additionalInfo,
        profileCreatedAt: profile.created_at,
        profileUsername: profile.username,
        profileFullName: profile.full_name,
        profileRole: profile.role,
      };
    }

    return NextResponse.json({
      success: dataConsistent,
      message: dataConsistent 
        ? 'User and profile are properly registered and consistent'
        : 'User registration verification failed',
      data: {
        authUser: authUser ? {
          id: authUser.id,
          email: authUser.email,
          created_at: authUser.created_at,
          email_confirmed_at: authUser.email_confirmed_at,
        } : null,
        profile: profile,
        verification: {
          authExists,
          profileExists,
          dataConsistent,
          ...additionalInfo
        }
      }
    });

  } catch (error) {
    console.error('Verification error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');
    const userId = searchParams.get('userId');

    return POST(new NextRequest(request.url, {
      method: 'POST',
      body: JSON.stringify({ email, userId }),
      headers: { 'Content-Type': 'application/json' }
    }));

  } catch (error) {
    console.error('Verification GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}