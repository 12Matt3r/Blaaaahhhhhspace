import { supabase } from '../lib/supabase';

// Social media API functions
export const socialApi = {
  // Posts
  async createPost(text: string) {
    const { data, error } = await supabase.functions.invoke('create-post', {
      body: { content: text }
    });
    
    if (error) throw error;
    return data?.data || data;
  },

  async deletePost(postId: string) {
    const { data, error } = await supabase.functions.invoke('delete-post', {
      body: { postId }
    });
    
    if (error) throw error;
    return data?.data || data;
  },

  async getPosts(limit = 20) {
    const { data, error } = await supabase
      .from('posts')
      .select(`
        *,
        profiles(
          id,
          display_name,
          username,
          avatar_url
        )
      `)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data;
  },

  async getThemeByProfileId(profileId: string) {
    const { data, error } = await supabase
      .from('profile_themes')
      .select('*')
      .eq('profile_id', profileId)
      .single();

    if (error) throw error;
    return data;
  },

  async updateTheme(themeData: any) {
    const { data, error } = await supabase
      .from('profile_themes')
      .update({
        theme_name: themeData.theme_name,
        background_type: themeData.background_type,
        background_value: themeData.background_value,
        accent_color: themeData.accent_color,
        font_combination: themeData.font_combination,
        layout_density: themeData.layout_density,
        updated_at: new Date().toISOString(),
      })
      .eq('id', themeData.id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getProfileByUsername(username:string) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('username', username)
      .single();

    if (error) throw error;
    return data;
  },

  async updateProfile(profile: { id: string; display_name?: string; bio?: string, avatar_url?: string }) {
    const { data, error } = await supabase
      .from('profiles')
      .update({
        display_name: profile.display_name,
        bio: profile.bio,
        avatar_url: profile.avatar_url,
        updated_at: new Date().toISOString(),
      })
      .eq('id', profile.id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async uploadAvatar(file: File) {
    const user = await this.getCurrentUser();
    if (!user) throw new Error('User not found');

    const fileName = `${user.id}/${Date.now()}-${file.name}`;
    const { data, error } = await supabase.storage
      .from('avatars')
      .upload(fileName, file);

    if (error) throw error;

    const { data: { publicUrl } } = supabase.storage
      .from('avatars')
      .getPublicUrl(data.path);

    return publicUrl;
  },

  async getVirtualRoomByUserId(userId: string) {
    const { data, error } = await supabase
      .from('virtual_rooms')
      .select('id')
      .eq('user_id', userId)
      .limit(1)
      .single();

    if (error) throw error;
    return data;
  },

  // Likes
  async likePost(postId: string) {
    const { data, error } = await supabase.functions.invoke('like-post', {
      body: { postId }
    });
    
    if (error) throw error;
    return data?.data || data;
  },

  async unlikePost(postId: string) {
    const { data, error } = await supabase.functions.invoke('unlike-post', {
      body: { postId }
    });
    
    if (error) throw error;
    return data?.data || data;
  },

  async getPostLikes(postId: string) {
    const { data, error } = await supabase
      .from('likes')
      .select('*')
      .eq('post_id', postId);

    if (error) throw error;
    return data;
  },

  async checkIfUserLikedPost(postId: string, userId: string) {
    const { data, error } = await supabase
      .from('likes')
      .select('*')
      .eq('post_id', postId)
      .eq('user_id', userId)
      .maybeSingle();

    if (error) throw error;
    return !!data;
  },

  // Bookmarks
  async bookmarkPost(postId: string) {
    const { data, error } = await supabase.functions.invoke('create-bookmark', {
      body: { postId }
    });
    
    if (error) throw error;
    return data?.data || data;
  },

  async unbookmarkPost(postId: string) {
    const { data, error } = await supabase.functions.invoke('delete-bookmark', {
      body: { postId }
    });
    
    if (error) throw error;
    return data?.data || data;
  },

  async checkIfUserBookmarkedPost(postId: string, userId: string) {
    const { data, error } = await supabase
      .from('bookmarks')
      .select('*')
      .eq('post_id', postId)
      .eq('user_id', userId)
      .maybeSingle();

    if (error) throw error;
    return !!data;
  },

  // Hashtags
  async getTrendingHashtags(limit = 10) {
    const { data, error } = await supabase
      .from('hashtags')
      .select(`
        *,
        post_hashtags(post_id)
      `)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data;
  },

  // Users/Profiles
  async getCurrentUser() {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) throw error;
    return user;
  },

  async getCurrentUserProfile() {
    const user = await this.getCurrentUser();
    if (!user) return null;

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async getSuggestedUsers(limit = 5) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data;
  },

  // Authentication
  async signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    
    if (error) throw error;
    return data;
  },

  async signUp(email: string, password: string, fullName?: string) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName
        },
        emailRedirectTo: `http://localhost:5173/auth/callback`
      }
    });
    
    if (error) throw error;
    return data;
  },

  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }
};