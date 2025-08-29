import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { socialApi } from '../../lib/api';
import { Profile } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import EditProfileModal from '../../components/profile/EditProfileModal';
import ThemeSelectionModal from '../../components/profile/ThemeSelectionModal';

const UserProfilePage = () => {
  const { username } = useParams<{ username: string }>();
  const { profile: currentUserProfile } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [theme, setTheme] = useState<any>(null);
  const [virtualRoomId, setVirtualRoomId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [isThemeModalOpen, setThemeModalOpen] = useState(false);

  const isOwner = currentUserProfile?.username === username;

  useEffect(() => {
    const fetchProfileAndTheme = async () => {
      if (!username) return;
      try {
        setLoading(true);
        const userProfile = await socialApi.getProfileByUsername(username);
        setProfile(userProfile);

        if (userProfile) {
          const room = await socialApi.getVirtualRoomByUserId(userProfile.user_id);
          if (room) {
            setVirtualRoomId(room.id);
          }
          const themeData = await socialApi.getThemeByProfileId(userProfile.id);
          if (themeData) {
            setTheme(themeData);
          }
        }
      } catch (error) {
        console.error('Error fetching profile or theme:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfileAndTheme();
  }, [username]);

  const handleProfileUpdate = (updatedProfile: Profile) => {
    setProfile(updatedProfile);
  };

  const handleThemeUpdate = (updatedTheme: any) => {
    setTheme(updatedTheme);
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!profile) {
    return <div>Profile not found</div>;
  }

  const pageStyle: React.CSSProperties = theme ? {
    '--background-color': theme.background_value || '#FFFFFF',
    '--accent-color': theme.accent_color || '#6366f1',
    '--text-color': theme.background_value === '#FFFFFF' ? '#000000' : '#FFFFFF',
    backgroundColor: 'var(--background-color)',
    color: 'var(--text-color)',
  } : {};

  return (
    <div className="min-h-screen p-4" style={pageStyle}>
      <div className="container mx-auto">
        <div className="bg-white/10 backdrop-blur-md shadow-lg rounded-lg p-6">
          <div className="flex justify-between items-start">
            <div className="flex items-center space-x-4">
              <img
                src={profile.avatar_url || 'https://via.placeholder.com/150'}
                alt={profile.display_name || profile.username}
                className="w-24 h-24 rounded-full border-2"
                style={{ borderColor: 'var(--accent-color)' }}
              />
              <div>
                <h1 className="text-2xl font-bold" style={{ color: 'var(--accent-color)' }}>{profile.display_name || profile.username}</h1>
                <p className="text-gray-400">@{profile.username}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {virtualRoomId && (
                <Link
                  to={`/rooms/${virtualRoomId}`}
                  className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded"
                >
                  Enter Virtual Room
                </Link>
              )}
              {isOwner && (
                <>
                  <button
                    onClick={() => setThemeModalOpen(true)}
                    className="text-white font-bold py-2 px-4 rounded"
                    style={{ backgroundColor: 'var(--accent-color)' }}
                  >
                    Customize Theme
                  </button>
                  <button
                    onClick={() => setEditModalOpen(true)}
                    className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
                  >
                    Edit Profile
                  </button>
                </>
              )}
            </div>
          </div>
          <div className="mt-4">
            <p className="text-gray-300" style={{ color: 'var(--text-color)' }}>{profile.bio}</p>
          </div>
        </div>
      </div>
      {isOwner && profile && (
        <>
          <EditProfileModal
            isOpen={isEditModalOpen}
            onClose={() => setEditModalOpen(false)}
            profile={profile}
            onProfileUpdate={handleProfileUpdate}
          />
          {theme && (
            <ThemeSelectionModal
              isOpen={isThemeModalOpen}
              onClose={() => setThemeModalOpen(false)}
              profileId={profile.id}
              currentTheme={theme}
              onThemeUpdate={handleThemeUpdate}
            />
          )}
        </>
      )}
    </div>
  );
};

export default UserProfilePage;
