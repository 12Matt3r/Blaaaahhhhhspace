import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { socialApi } from '../../lib/api';
import { Profile } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import EditProfileModal from '../../components/profile/EditProfileModal';

const UserProfilePage = () => {
  const { username } = useParams<{ username: string }>();
  const { profile: currentUserProfile } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [virtualRoomId, setVirtualRoomId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setEditModalOpen] = useState(false);

  const isOwner = currentUserProfile?.username === username;

  useEffect(() => {
    const fetchProfileAndRoom = async () => {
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
        }
      } catch (error) {
        console.error('Error fetching profile or room:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfileAndRoom();
  }, [username]);

  const handleProfileUpdate = (updatedProfile: Profile) => {
    setProfile(updatedProfile);
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!profile) {
    return <div>Profile not found</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <div className="bg-white shadow-md rounded-lg p-6">
        <div className="flex justify-between items-start">
          <div className="flex items-center space-x-4">
            <img
              src={profile.avatar_url || 'https://via.placeholder.com/150'}
              alt={profile.display_name || profile.username}
              className="w-24 h-24 rounded-full"
            />
            <div>
              <h1 className="text-2xl font-bold">{profile.display_name || profile.username}</h1>
              <p className="text-gray-500">@{profile.username}</p>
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
              <button
                onClick={() => setEditModalOpen(true)}
                className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
              >
                Edit Profile
              </button>
            )}
          </div>
        </div>
        <div className="mt-4">
          <p className="text-gray-700">{profile.bio}</p>
        </div>
      </div>
      {isOwner && (
        <EditProfileModal
          isOpen={isEditModalOpen}
          onClose={() => setEditModalOpen(false)}
          profile={profile}
          onProfileUpdate={handleProfileUpdate}
        />
      )}
    </div>
  );
};

export default UserProfilePage;
