'use client';

import { useState } from 'react';

interface UserRegistrationData {
  email: string;
  password: string;
  username: string;
  full_name: string;
}

interface VerificationResult {
  success: boolean;
  message: string;
  data: {
    authUser: any;
    profile: any;
    verification: {
      authExists: boolean;
      profileExists: boolean;
      dataConsistent: boolean;
      [key: string]: any;
    };
  };
}

export default function UserTestPage() {
  const [registrationData, setRegistrationData] = useState<UserRegistrationData>({
    email: '',
    password: '',
    username: '',
    full_name: ''
  });
  
  const [verificationEmail, setVerificationEmail] = useState('');
  const [verificationUserId, setVerificationUserId] = useState('');
  
  const [deletionEmail, setDeletionEmail] = useState('');
  const [deletionUserId, setDeletionUserId] = useState('');
  
  const [registrationResult, setRegistrationResult] = useState<any>(null);
  const [verificationResult, setVerificationResult] = useState<VerificationResult | null>(null);
  const [deletionResult, setDeletionResult] = useState<any>(null);
  
  const [loading, setLoading] = useState(false);

  const handleRegistration = async () => {
    setLoading(true);
    setRegistrationResult(null);
    
    // Client-side validation
    if (registrationData.password.length < 6) {
      setRegistrationResult({ 
        error: 'Password must be at least 6 characters long' 
      });
      setLoading(false);
      return;
    }
    
    if (!registrationData.email) {
      setRegistrationResult({ 
        error: 'Email is required' 
      });
      setLoading(false);
      return;
    }
    
    try {
      const response = await fetch('api/register-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(registrationData),
      });
      
      const result = await response.json();
      setRegistrationResult(result);
      
      // Auto-fill email in verification field upon successful registration
      if (result.success && result.data?.user?.email) {
        setVerificationEmail(result.data.user.email);
        setVerificationUserId(result.data.user.id);
        setDeletionEmail(result.data.user.email);
        setDeletionUserId(result.data.user.id);
      }
    } catch (error) {
      setRegistrationResult({ error: 'Registration failed' });
    } finally {
      setLoading(false);
    }
  };

  const handleVerification = async () => {
    setLoading(true);
    setVerificationResult(null);
    
    try {
      const response = await fetch('api/verify-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: verificationEmail || undefined,
          userId: verificationUserId || undefined,
        }),
      });
      
      const result = await response.json();
      setVerificationResult(result);
    } catch (error) {
      setVerificationResult({
        success: false,
        message: 'Verification failed',
        data: {
          authUser: null,
          profile: null,
          verification: {
            authExists: false,
            profileExists: false,
            dataConsistent: false,
          }
        }
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeletion = async () => {
    setLoading(true);
    setDeletionResult(null);
    
    try {
      const response = await fetch('api/delete-user', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: deletionEmail || undefined,
          userId: deletionUserId || undefined,
        }),
      });
      
      const result = await response.json();
      setDeletionResult(result);
      
      // Clear forms if deletion was successful
      if (result.success) {
        setVerificationEmail('');
        setVerificationUserId('');
        setDeletionEmail('');
        setDeletionUserId('');
        setRegistrationResult(null);
        setVerificationResult(null);
      }
    } catch (error) {
      setDeletionResult({
        success: false,
        error: 'User deletion failed',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <h1 className="text-3xl font-bold mb-8">Supabase User Registration and Verification Test</h1>
      
      {/* User Registration Section */}
      <div className="mb-8 p-6 border rounded-lg">
        <h2 className="text-2xl font-semibold mb-4">1. User Registration</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <input
            type="email"
            placeholder="Email"
            className="p-2 border rounded"
            value={registrationData.email}
            onChange={(e) => setRegistrationData({...registrationData, email: e.target.value})}
          />
          <div>
            <input
              type="password"
              placeholder="Password (min 6 characters)"
              className={`p-2 border rounded w-full ${
                registrationData.password.length > 0 && registrationData.password.length < 6 
                  ? 'border-red-300 bg-red-50' 
                  : registrationData.password.length >= 6 
                  ? 'border-green-300 bg-green-50' 
                  : 'border-gray-300'
              }`}
              value={registrationData.password}
              onChange={(e) => setRegistrationData({...registrationData, password: e.target.value})}
            />
            <small className={`text-xs mt-1 block ${
              registrationData.password.length > 0 && registrationData.password.length < 6 
                ? 'text-red-500' 
                : registrationData.password.length >= 6 
                ? 'text-green-500' 
                : 'text-gray-500'
            }`}>
              Password must be at least 6 characters long 
              {registrationData.password.length > 0 && (
                <span className="ml-1">
                  ({registrationData.password.length}/6)
                </span>
              )}
            </small>
          </div>
          <input
            type="text"
            placeholder="Username (optional)"
            className="p-2 border rounded"
            value={registrationData.username}
            onChange={(e) => setRegistrationData({...registrationData, username: e.target.value})}
          />
          <input
            type="text"
            placeholder="Full Name (optional)"
            className="p-2 border rounded"
            value={registrationData.full_name}
            onChange={(e) => setRegistrationData({...registrationData, full_name: e.target.value})}
          />
        </div>
        
        <button
          onClick={handleRegistration}
          disabled={loading}
          className="px-4 py-2 bg-blue-500 text-white rounded disabled:opacity-50"
        >
          {loading ? 'Registering...' : 'Register User'}
        </button>
        
        {registrationResult && (
          <div className="mt-4 p-4 border rounded bg-gray-50">
            <h3 className="font-semibold mb-2">Registration Result:</h3>
            <pre className="whitespace-pre-wrap text-sm">
              {JSON.stringify(registrationResult, null, 2)}
            </pre>
          </div>
        )}
      </div>

      {/* Verification Section */}
      <div className="mb-8 p-6 border rounded-lg">
        <h2 className="text-2xl font-semibold mb-4">2. Registration Verification</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <input
            type="email"
            placeholder="Email to verify"
            className="p-2 border rounded"
            value={verificationEmail}
            onChange={(e) => setVerificationEmail(e.target.value)}
          />
          <input
            type="text"
            placeholder="User ID (optional)"
            className="p-2 border rounded"
            value={verificationUserId}
            onChange={(e) => setVerificationUserId(e.target.value)}
          />
        </div>
        
        <button
          onClick={handleVerification}
          disabled={loading}
          className="px-4 py-2 bg-green-500 text-white rounded disabled:opacity-50"
        >
          {loading ? 'Verifying...' : 'Verify Registration'}
        </button>
        
        {verificationResult && (
          <div className="mt-4 p-4 border rounded bg-gray-50">
            <h3 className="font-semibold mb-2">Verification Result:</h3>
            
            <div className="mb-4">
              <div className={`inline-block px-3 py-1 rounded text-sm font-medium ${
                verificationResult.success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                {verificationResult.success ? '✓ Success' : '✗ Failed'}
              </div>
              <p className="mt-2">{verificationResult.message}</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className={`p-3 rounded ${
                verificationResult.data.verification.authExists ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
              } border`}>
                <h4 className="font-medium">Auth User</h4>
                <p>{verificationResult.data.verification.authExists ? 'Exists' : 'Does not exist'}</p>
              </div>
              
              <div className={`p-3 rounded ${
                verificationResult.data.verification.profileExists ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
              } border`}>
                <h4 className="font-medium">Profile</h4>
                <p>{verificationResult.data.verification.profileExists ? 'Exists' : 'Does not exist'}</p>
              </div>
              
              <div className={`p-3 rounded ${
                verificationResult.data.verification.dataConsistent ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
              } border`}>
                <h4 className="font-medium">Data Consistency</h4>
                <p>{verificationResult.data.verification.dataConsistent ? 'Consistent' : 'Inconsistent'}</p>
              </div>
            </div>
            
            <details className="mt-4">
              <summary className="cursor-pointer font-medium">View Details</summary>
              <pre className="mt-2 whitespace-pre-wrap text-sm">
                {JSON.stringify(verificationResult, null, 2)}
              </pre>
            </details>
          </div>
        )}
      </div>

      {/* User Deletion Section */}
      <div className="mb-8 p-6 border rounded-lg border-red-200 bg-red-50">
        <h2 className="text-2xl font-semibold mb-4 text-red-700">3. User Deletion</h2>
        <div className="mb-3 p-3 bg-red-100 border border-red-300 rounded text-red-700 text-sm">
          <strong>⚠️ Warning:</strong> This will permanently delete the user from auth.users and profiles tables. This action cannot be undone.
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <input
            type="email"
            placeholder="Email to delete"
            className="p-2 border rounded"
            value={deletionEmail}
            onChange={(e) => setDeletionEmail(e.target.value)}
          />
          <input
            type="text"
            placeholder="User ID (optional)"
            className="p-2 border rounded"
            value={deletionUserId}
            onChange={(e) => setDeletionUserId(e.target.value)}
          />
        </div>
        
        <button
          onClick={handleDeletion}
          disabled={loading || (!deletionEmail && !deletionUserId)}
          className="px-4 py-2 bg-red-500 text-white rounded disabled:opacity-50 hover:bg-red-600"
        >
          {loading ? 'Deleting...' : 'Delete User'}
        </button>
        
        {deletionResult && (
          <div className="mt-4 p-4 border rounded bg-gray-50">
            <h3 className="font-semibold mb-2">Deletion Result:</h3>
            
            <div className="mb-4">
              <div className={`inline-block px-3 py-1 rounded text-sm font-medium ${
                deletionResult.success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                {deletionResult.success ? '✓ Success' : '✗ Failed'}
              </div>
              <p className="mt-2">{deletionResult.message || deletionResult.error}</p>
            </div>
            
            {deletionResult.success && deletionResult.data && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div className={`p-3 rounded ${
                  deletionResult.data.verification.authUserDeleted ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
                } border`}>
                  <h4 className="font-medium">Auth User</h4>
                  <p>{deletionResult.data.verification.authUserDeleted ? 'Deleted' : 'Not deleted'}</p>
                </div>
                
                <div className={`p-3 rounded ${
                  deletionResult.data.verification.profileDeleted ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
                } border`}>
                  <h4 className="font-medium">Profile</h4>
                  <p>{deletionResult.data.verification.profileDeleted ? 'Deleted' : 'Not deleted'}</p>
                </div>
              </div>
            )}
            
            <details className="mt-4">
              <summary className="cursor-pointer font-medium">View Details</summary>
              <pre className="mt-2 whitespace-pre-wrap text-sm">
                {JSON.stringify(deletionResult, null, 2)}
              </pre>
            </details>
          </div>
        )}
      </div>

      {/* Usage Guide */}
      <div className="p-6 border rounded-lg bg-blue-50">
        <h2 className="text-xl font-semibold mb-3">Usage Guide</h2>
        <ol className="list-decimal list-inside space-y-2 text-sm">
          <li>First, enter email and password (minimum 6 characters) in the user registration section. Username and full name are optional.</li>
          <li>Click 'Register User' to create the account.</li>
          <li>If registration is successful, the user ID and profile information will be displayed in the results.</li>
          <li>The registered user's email will be automatically filled in the verification and deletion sections.</li>
          <li>Click 'Verify Registration' to check if the data was correctly registered in auth.users and profiles tables.</li>
          <li>In the verification results, you can check Auth User, Profile, and Data Consistency separately.</li>
          <li><strong>Optional:</strong> Use the deletion section to permanently remove a user from both auth.users and profiles tables.</li>
        </ol>
      </div>
    </div>
  );
}