import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabaseClient';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

export async function DELETE(request: NextRequest) {
  try {
    // Check if admin client is available
    if (!supabaseAdmin) {
      return NextResponse.json(
        { error: 'Admin operations not available. Please configure SUPABASE_SERVICE_ROLE_KEY in your environment variables.' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { userId, email } = body;

    // Either userId or email is required
    if (!userId && !email) {
      return NextResponse.json(
        { error: 'Either userId or email is required' },
        { status: 400 }
      );
    }

    let userToDelete = null;

    // 1. Find the user if only email is provided
    if (!userId && email) {
      // Get user by email using admin API
      const { data: users, error: listError } = await supabaseAdmin.auth.admin.listUsers();
      
      if (listError) {
        return NextResponse.json(
          { error: `Failed to list users: ${listError.message}` },
          { status: 400 }
        );
      }

      userToDelete = users.users.find(user => user.email === email);
      
      if (!userToDelete) {
        return NextResponse.json(
          { error: 'User not found with the provided email' },
          { status: 404 }
        );
      }
    } else {
      // Verify user exists if userId is provided
      const { data: userData, error: userError } = await supabaseAdmin.auth.admin.getUserById(userId);
      
      if (userError || !userData.user) {
        return NextResponse.json(
          { error: 'User not found with the provided userId' },
          { status: 404 }
        );
      }
      
      userToDelete = userData.user;
    }

    const userIdToDelete = userToDelete.id;
    const userEmailToDelete = userToDelete.email;

    // 2. Delete profile from profiles table first (foreign key constraint)
    const { error: profileDeleteError } = await supabase
      .from('profiles')
      .delete()
      .eq('id', userIdToDelete);

    if (profileDeleteError) {
      console.error('Profile deletion error:', profileDeleteError);
      // Continue with auth user deletion even if profile deletion fails
      // The auth user deletion will cascade delete the profile due to foreign key constraint
    }

    // 3. Delete user from auth.users using admin API
    const { error: authDeleteError } = await supabaseAdmin.auth.admin.deleteUser(userIdToDelete);

    if (authDeleteError) {
      return NextResponse.json(
        { error: `Failed to delete user from auth: ${authDeleteError.message}` },
        { status: 400 }
      );
    }

    // 4. Verify deletion by trying to fetch the user
    const { data: verifyData, error: verifyError } = await supabaseAdmin.auth.admin.getUserById(userIdToDelete);
    
    const isDeleted = verifyError || !verifyData.user;

    return NextResponse.json({
      success: true,
      message: 'User deleted successfully',
      data: {
        deletedUser: {
          id: userIdToDelete,
          email: userEmailToDelete,
        },
        verification: {
          authUserDeleted: isDeleted,
          profileDeleted: !profileDeleteError,
        }
      },
    });

  } catch (error) {
    console.error('User deletion error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  // Allow POST method as well for easier testing
  return DELETE(request);
}