import { useAuth } from '../context/AuthContext.jsx';
import { useNetwork } from '../context/NetworkContext.jsx';
import { useResource } from './useResource.js';
import { useAction } from './useAction.js';
import { getProfile, updateProfile } from '../services/profileService.js';
import { uploadPicture } from '../services/uploadService.js';

export const useProfile = id => useResource(id ? getProfile : null, id);

export function useEditProfile(profile) {
  const { updateUser } = useAuth();
  const { refresh, setNotice } = useNetwork();
  const action = useAction();
  function saveProfile({ headline, about, picture, removePicture }) {
    return action.run(async () => {
      let profilePictureUrl = removePicture ? '' : profile.profilePictureUrl || '';
      if (picture) {
        if (picture.size > 5 * 1024 * 1024) throw new Error('Image must be 5 MB or smaller.');
        if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(picture.type)) throw new Error('Choose a JPG, PNG, WebP or GIF image.');
        profilePictureUrl = await uploadPicture(picture);
      }
      updateUser(await updateProfile({ headline, about, profilePictureUrl }));
      setNotice('Profile updated.');
      await refresh();
    });
  }
  return { ...action, saveProfile };
}
