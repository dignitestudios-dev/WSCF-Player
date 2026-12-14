"use client";

import { useState } from "react";
import { useAuthUserQuery, useUpdateProfileMutation } from "@/features/auth/api/auth.queries";
import { uploadProfileImage } from "@/features/auth/api/auth.service";
import { useUpdateChildMutation } from "@/features/players/api/children.queries";
import { showApiSuccessToast, showApiErrorToast } from "@/lib/api-toast";
import { parseCalendarDate, toCalendarDateString } from "@/lib/calendar-date";

export function useMyProfile() {
  const { data, isPending } = useAuthUserQuery();
  const [isEditOpen, setIsEditOpen] = useState(false);

  // The account is the parent's; `playerProfile` is the child the app is
  // currently showing. Which of the two a field comes from matters: the name
  // and grade are the child's, the address and contact details are the
  // household's.
  const user = data?.data?.user;
  const playerProfile = data?.data?.playerProfile;
  // Counted by the API with the same rules as the lists the two cards open.
  const enrolledCount = data?.data?.enrolledTournamentCount || 0;
  const historyCount = data?.data?.historyTournamentCount || 0;

  // Guardians live on the account. Prefer the primary, otherwise whichever
  // one was given.
  const parentObj = user?.parents;
  const mother = parentObj?.mother;
  const father = parentObj?.father;
  const isMotherPrimary = Boolean(mother?.isPrimary);
  const isFatherPrimary = Boolean(father?.isPrimary) || (!isMotherPrimary && Boolean(father));
  const parent = isMotherPrimary ? mother : (father || mother);

  const isCoach = user?.role === "coach";

  const profile: MyProfile = {
    isCoach,
    name: playerProfile?.name || "N/A",
    // The stored halves, not the joined string. `name` is only for display.
    firstName: playerProfile?.firstName || "",
    lastName: playerProfile?.lastName || "",
    // Issued with the first membership. Never the database id: shown as an ID
    // it would look real but identify nothing.
    userId: playerProfile?.membershipId || "N/A",
    gender: playerProfile?.gender || "N/A",
    // /user/me returns a team object, or null when the player is on no team.
    team: playerProfile?.team?.name || "N/A",
    city: user?.address?.city || "N/A",
    // Read as a calendar day, never converted to the browser's timezone — at
    // UTC-6 that turned a birthday into the day before.
    dateOfBirth: playerProfile?.dob
      ? (parseCalendarDate(playerProfile.dob)?.toLocaleDateString("en-US", {
          month: "2-digit",
          day: "2-digit",
          year: "numeric",
        }) ?? "N/A")
      : "N/A",
    birthDate: toCalendarDateString(parseCalendarDate(playerProfile?.dob)),
    // The account email: a child has none of their own.
    email: user?.email || "N/A",
    division: playerProfile?.division || "N/A",
    grade: playerProfile?.grade || "N/A",
    // Set by an admin when a rating is assigned, and shown here read-only:
    // parents see it, they do not edit it.
    sigma: playerProfile?.sigma || "N/A",
    avatarUrl:
      user?.profileImage ||
      "/images/images.png",
    currentRating: playerProfile?.rating || 0,
    ratingStatus: playerProfile?.ratingStatus,
    ratingSource: playerProfile?.ratingSource,
    enrolledTournaments: enrolledCount,
    historyScore: String(historyCount).padStart(2, "0"),
    parent: {
      name: parent?.name || user?.name || "N/A",
      email: parent?.email || user?.email || "N/A",
      phone: parent?.phone || user?.phone || "N/A",
    },
    // Kept apart, so the edit form can put each guardian in their own row.
    parents: {
      ...(father
        ? {
            father: {
              name: father.name || "",
              email: father.email || (isFatherPrimary ? (user?.email || "") : ""),
              phone: father.phone || "",
              isPrimary: isFatherPrimary,
            },
          }
        : {}),
      ...(mother
        ? {
            mother: {
              name: mother.name || "",
              email: mother.email || (isMotherPrimary ? (user?.email || "") : ""),
              phone: mother.phone || "",
              isPrimary: isMotherPrimary,
            },
          }
        : {}),
    },
  };

  function openEditProfile() {
    setIsEditOpen(true);
  }

  function closeEditProfile() {
    setIsEditOpen(false);
  }

  const { mutateAsync: updateProfile, isPending: isMutationPending } = useUpdateProfileMutation();
  const { mutateAsync: updateChild, isPending: isChildPending } =
    useUpdateChildMutation();
  const [isUploading, setIsUploading] = useState(false);

  const isUpdating = isMutationPending || isChildPending || isUploading;

  async function saveProfile(values: EditProfileFields) {
    try {
      let profileImageUrl = undefined;

      if (values.profileImage && values.profileImage instanceof File) {
        setIsUploading(true);
        const uploadResponse = await uploadProfileImage(values.profileImage);
        profileImageUrl = uploadResponse.url;
      }

      // The edit form spans both records, so the save is split to match.
      // Sending a child's name or grade to the account endpoint would rename
      // the parent and drop the grade on the floor.
      if (playerProfile?._id) {
        await updateChild({
          childId: playerProfile._id,
          payload: {
            firstName: values.firstName,
            lastName: values.lastName,
            grade: values.grade,
            ...(values.gender ? { gender: values.gender } : {}),
            // Only when there is one: an empty box means "leave it as it is".
            ...(values.dob ? { dob: values.dob } : {}),
          },
        });
      }

      // Both guardians are sent under their own key. Collapsing them into a
      // single `parentName` meant whichever row the admin typed in was written
      // to whichever guardian happened to be primary -- so editing the father
      // could rewrite the mother, and edits to the second row were dropped
      // entirely. `isPrimary` is not sent: the server keeps its own.
      // A coach's player has no parents, and the address is the coach's own,
      // so only a new photo is left for the account.
      if (isCoach) {
        const response = profileImageUrl
          ? await updateProfile({ profileImage: profileImageUrl })
          : undefined;
        showApiSuccessToast(response, "Player updated successfully");
        setIsEditOpen(false);
        return;
      }

      const response = await updateProfile({
        city: values.city ?? "",
        parents: {
          father: {
            name: values.fatherName || "",
            phone: values.fatherPhone || "",
            email: values.fatherEmail || "",
          },
          mother: {
            name: values.motherName || "",
            phone: values.motherPhone || "",
            email: values.motherEmail || "",
          },
        },
        ...(profileImageUrl ? { profileImage: profileImageUrl } : {}),
      });
      showApiSuccessToast(response, "Profile updated successfully");
      setIsEditOpen(false);
    } catch (error: any) {
      showApiErrorToast(error, "Failed to update profile");
    } finally {
      setIsUploading(false);
    }
  }

  return {
    profile,
    isPending,
    isCoach,
    hasPlayer: Boolean(playerProfile?._id),
    isUpdating,
    isEditOpen,
    openEditProfile,
    closeEditProfile,
    saveProfile,
  };
}
