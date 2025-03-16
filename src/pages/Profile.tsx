import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/use-toast';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Alert, AlertDescription } from '@/components/ui/alert';

const Profile = () => {
  const { user, updateProfile, error, loading } = useAuth();
  const { toast } = useToast();
  
  const [username, setUsername] = useState(user?.username || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [profilePicture, setProfilePicture] = useState(user?.profilePicture || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Update profile info without password change
    if (!newPassword && !currentPassword) {
      await updateProfile({ username, bio, profilePicture });
      if (!error) {
        toast({
          title: "Profile updated",
          description: "Your profile has been successfully updated.",
        });
      }
      return;
    }
    
    // Validate password fields if attempting to change password
    if (newPassword) {
      if (!currentPassword) {
        setPasswordError('Current password is required');
        return;
      }
      
      if (newPassword !== confirmPassword) {
        setPasswordError('New passwords do not match');
        return;
      }
      
      if (newPassword.length < 6) {
        setPasswordError('Password must be at least 6 characters');
        return;
      }
      
      setPasswordError('');
      await updateProfile({ 
        username, 
        bio, 
        profilePicture,
        currentPassword,
        newPassword
      });
      
      if (!error) {
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        toast({
          title: "Profile updated",
          description: "Your profile and password have been successfully updated.",
        });
      }
    }
  };

  // Show first letter of username as avatar fallback
  const fallbackInitial = username ? username[0].toUpperCase() : 'U';

  return (
    <div className="container max-w-3xl py-8">
      <Card>
        <CardHeader>
          <CardTitle>Your Profile</CardTitle>
          <CardDescription>View and update your profile information</CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          
          <form onSubmit={handleUpdateProfile}>
            <div className="flex flex-col md:flex-row gap-6 mb-6">
              <div className="flex flex-col items-center">
                <Avatar className="h-24 w-24 mb-4">
                  <AvatarImage src={profilePicture} />
                  <AvatarFallback>{fallbackInitial}</AvatarFallback>
                </Avatar>
              </div>
              
              <div className="space-y-4 flex-1">
                <div>
                  <label className="text-sm font-medium mb-1 block">Username</label>
                  <Input
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Username"
                    required
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-1 block">Profile Picture URL</label>
                  <Input
                    value={profilePicture}
                    onChange={(e) => setProfilePicture(e.target.value)}
                    placeholder="https://example.com/your-image.jpg"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-1 block">Bio</label>
                  <Textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Tell us about yourself"
                    rows={3}
                  />
                </div>
              </div>
            </div>
            
            <div className="mt-8">
              <h3 className="text-lg font-medium mb-4">Change Password</h3>
              
              {passwordError && (
                <Alert variant="destructive" className="mb-4">
                  <AlertDescription>{passwordError}</AlertDescription>
                </Alert>
              )}
              
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Current Password</label>
                  <Input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter your current password"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-1 block">New Password</label>
                  <Input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter your new password"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-1 block">Confirm New Password</label>
                  <Input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your new password"
                  />
                </div>
              </div>
            </div>
            
            <Button type="submit" className="mt-6" disabled={loading}>
              {loading ? 'Saving...' : 'Save Changes'}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex justify-between">
          <p className="text-sm text-muted-foreground">
            {user?.role === 'admin' ? 'You have admin privileges' : 'Standard user account'}
          </p>
        </CardFooter>
      </Card>
    </div>
  );
};

export default Profile; 