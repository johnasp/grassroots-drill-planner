export interface Drill {
  drill_id: number;
  title: string;
  drill_url: string;
  number_of_players?: string | null;
  pitch_size?: string | null;
  instructions_setup?: string | null;
  coaching_notes?: string | null;
  progression_one?: string | null;
  progression_two?: string | null;
  video_file_path: string;
  thumbnail_path?: string;
  drill_tags: string[];
}

export interface Session {
  id: string;
  title: string;
  date: string;
  drills: Drill[];
  ageGroup?: string;
  playerCount: number;
}
