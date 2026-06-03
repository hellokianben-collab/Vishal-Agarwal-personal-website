// Serializable DTOs passed from server components to client components.

export type AchievementDTO = {
  id: string;
  title: string;
  body: string | null;
  mediaUrl: string | null;
  mediaType: string | null;
  category: string | null;
  date: string;
  visible: boolean;
  pinned: boolean;
};

export type GoalTaskDTO = {
  id: string;
  title: string;
  done: boolean;
};

export type GoalDTO = {
  id: string;
  title: string;
  body: string | null;
  targetAt: string | null;
  visible: boolean;
  tasks: GoalTaskDTO[];
};

export type PackageDTO = {
  id: string;
  name: string;
  category: string;
  description: string | null;
  features: string | null;
  price: number;
  currency: string;
  durationMins: number;
  popular: boolean;
  visible: boolean;
};

export type VideoDTO = {
  id: string;
  title: string;
  url: string;
  thumbnail: string | null;
  visible: boolean;
};

export type SlotDTO = {
  id: string;
  startsAt: string;
  endsAt: string;
};
