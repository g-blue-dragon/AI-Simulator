## Testing
- api/ping-n8n
- api/test-supabase
- api/test-gptmaker
- api/test-elevenlabs

# Environment Variables Setup

To use the user management features (delete and verify), you need to add the Supabase Service Role Key to your environment variables.

## Required Environment Variables

Add these to your `.env.local` file:

```bash
# Existing variables (already configured)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key

# New variable needed for admin operations
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

## How to find your Service Role Key:

1. Go to your Supabase project dashboard
2. Navigate to Settings > API
3. Copy the "service_role" key (NOT the anon key)
4. Add it to your `.env.local` file

## Security Notes:

- The Service Role Key has admin privileges and bypasses RLS (Row Level Security)
- Never expose this key in client-side code
- Only use it in server-side API routes
- In production, consider additional authentication before allowing user deletion

## What this enables:

- ✅ User deletion from auth.users table
- ✅ User verification with auth user details
- ✅ Listing users by email for deletion
- ✅ Admin-level operations

Without this key, you'll get "User not allowed" errors when trying to delete or verify users.