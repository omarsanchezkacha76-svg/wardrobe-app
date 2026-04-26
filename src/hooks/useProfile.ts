import { useQuery, useMutation } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { queryClient } from "@/lib/queryClient";
import { useAuthStore } from "@/stores/authStore";
import type { Profile } from "@/types/profile.types";

export function useProfile() {
  const { user } = useAuthStore();

  return useQuery({
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user!.id)
        .single();
      if (error) throw error;
      const profile = data as Profile;
      useAuthStore.getState().setProfile(profile);
      return profile;
    },
    enabled: !!user,
  });
}

export function useUpdateProfile() {
  return useMutation({
    mutationFn: async (updates: Partial<Profile>) => {
      const { data: { user } } = await supabase.auth.getUser();
      const { data, error } = await supabase
        .from("profiles")
        .update(updates)
        .eq("user_id", user!.id)
        .select()
        .single();
      if (error) throw error;
      return data as Profile;
    },
    onSuccess: (profile) => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      useAuthStore.getState().setProfile(profile);
    },
  });
}

export function useUploadAvatar() {
  return useMutation({
    mutationFn: async (uri: string) => {
      const { compressAndEncode } = await import("@/utils/imageUtils");
      const { uploadToStorage, profileAvatarPath } = await import("@/utils/storageUtils");
      const { data: { user } } = await supabase.auth.getUser();
      const base64 = await compressAndEncode(uri);
      const path = profileAvatarPath(user!.id);
      const url = await uploadToStorage("profile-avatars", path, base64);
      const { data, error } = await supabase
        .from("profiles")
        .update({ avatar_url: url })
        .eq("user_id", user!.id)
        .select()
        .single();
      if (error) throw error;
      return data as Profile;
    },
    onSuccess: (profile) => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      useAuthStore.getState().setProfile(profile);
    },
  });
}
