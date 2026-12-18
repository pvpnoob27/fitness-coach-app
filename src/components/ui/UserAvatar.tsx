"use client";

import React from "react";

interface UserAvatarProps {
  name: string;
  avatarUrl?: string | null;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES = {
  xs: "h-6 w-6 rounded-lg text-[10px]",
  sm: "h-10 w-10 rounded-xl text-xs",
  md: "h-11 w-11 rounded-2xl text-sm",
  lg: "h-16 w-16 rounded-2xl text-xl",
};

export function UserAvatar({ name, avatarUrl, size = "sm", className = "" }: UserAvatarProps) {
  const initials = (name || "AT").trim().slice(0, 2).toUpperCase();

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        className={`shrink-0 object-cover border border-border/60 ${SIZE_CLASSES[size]} ${className}`}
      />
    );
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center bg-accent-soft font-extrabold text-accent ${SIZE_CLASSES[size]} ${className}`}
    >
      {initials}
    </span>
  );
}
