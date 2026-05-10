// childId is a Convex `Id<"children">` (string at runtime).
export type ChildId = string;

export interface Child {
  id: ChildId;
  name: string;
  age: number;
  gender: 'm' | 'f';
  color: string;
  avatar: string;
}

export interface Domain {
  id: string;            // domain slug (e.g. "language")
  name: string;
  icon: string;
  color: string;
  bg: string;
  skills: Record<number, string[]>;
  rawSkills?: { id: string; name: string; isCustom: boolean; isHidden: boolean; ages: number[] }[];
}



export type Rating = 1 | 2 | 3;

export interface Mapping {
  [childId: string]: {
    [domainId: string]: {
      [skillName: string]: Rating | undefined;
      __notes?: { [skillName: string]: string | undefined };
      __note?: string;
    };
  };
}

export interface MappingStage {
  id: string;
  order: number;
  title: string;
  description: string;
  successCriteria?: string;
  exampleObservation?: string;
}

export interface Task {
  id: string;
  title: string;
  domain: string;
  subdomain: string;
  skillId?: string;
  level: number;
  age: number;
  duration: number;
  type: 'individual' | 'small_group' | 'circle' | 'transition';
  physical: boolean;
  materials: string[];
  description: string;
  tags: string[];
  visibility?: 'private' | 'kg' | 'public';
  isMine?: boolean;
  creatorName?: string;
  creditRewarded?: boolean;
  taskMode?: 'regular' | 'mapping';
  mappingSkill?: string;
  mappingStageCount?: number;
  mappingStages?: MappingStage[];
}

export interface GroupConfig {
  maxSize: number;
  assignments: Record<string, string>;
  dismissed: Record<string, boolean>;
}

export interface KindergartenInfo {
  id: string;
  name: string;
  teacher: string;
  yearStart: string;
}

export interface TransitionIdea {
  title: string;
  instruction: string;
  times: string[];
  size: string[];
  domain: string;
  timeLabel: string;
  sizeLabel: string;
}

export interface UserProfile {
  firstName: string;
  lastName?: string;
  email: string;
  plan: 'free' | 'pro' | 'advanced';
  isSuperUser: boolean;
  lastPasswordReset?: number;
}

export interface GanStore {
  isSuperUser: boolean;
  profile: UserProfile | null;
  kindergarten: any;
  children: Child[];
  domains: Domain[];
  mappings: Mapping;
  groupConfig: GroupConfig;
  smartFill: { childId: ChildId, domainId: string, skill: string } | null;
  toast: string | null;
  modal: { title: string, content: React.ReactNode, footer?: React.ReactNode } | null;
  ready: boolean;
  kindergartenId: string | null;
  updateRating: (childId: ChildId, domainId: string, skill: string, rating: Rating) => void;
  updateNote: (childId: ChildId, domainId: string, note: string) => void;
  updateSkillNote: (childId: ChildId, domainId: string, skill: string, note: string) => void;
  updateGroupConfig: (config: Partial<GroupConfig>) => void;
  updateGroupAssignment: (key: string, level: string) => void;
  updateGroupDismissed: (key: string, dismissed: boolean) => void;
  updateGroupMaxSize: (n: number) => void;
  setSmartFill: (sf: { childId: ChildId, domainId: string, skill: string } | null) => void;
  setToast: (msg: string | null) => void;
  setModal: (modal: { title: string, content: React.ReactNode, footer?: React.ReactNode } | null) => void;
  toggleHiddenSkill?: (skillId: string, hide: boolean) => void;
  updateSkillAges?: (skillId: string, ages: number[]) => void;
}

export interface AIActivity {
  title: string;
  duration: string;
  materials: string[];
  steps: string[];
}
