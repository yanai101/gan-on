import { useEffect, useState, useRef } from 'react';
import { useQuery, useMutation, useConvex } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { Child, Domain, Mapping, Rating, GroupConfig, GanStore, ChildId } from '../types';

let currentSmartFill: { childId: ChildId, domainId: string, skill: string } | null = null;
let currentToast: string | null = null;
let currentModal: { title: string, content: React.ReactNode, footer?: React.ReactNode } | null = null;
let dev_simulateNoGanName = false;

export const toggleDevSimulateNoGan = () => {
  dev_simulateNoGanName = !dev_simulateNoGanName;
  notify();
};

const listeners: Set<() => void> = new Set();
const notify = () => listeners.forEach(l => l());

export function useGanStore(): GanStore {
  const [, setTick] = useState(0);
  const forceUpdate = () => setTick(t => t + 1);

  useEffect(() => {
    listeners.add(forceUpdate);
    return () => { listeners.delete(forceUpdate); };
  }, []);

  const convex = useConvex();
  const ctx = useQuery(api.bootstrap.getDemoContext, {});
  const seededRef = useRef(false);
  const ensuredRef = useRef(false);

  // Auto-seed on first load if DB is empty
  useEffect(() => {
    if (ctx === null && !seededRef.current) {
      seededRef.current = true;
      convex.mutation(api.seed.seedDemo, {}).catch(console.error);
    }
  }, [ctx, convex]);

  // One-shot migration: make sure user one has the canonical email + super flag.
  useEffect(() => {
    if (ctx && !ensuredRef.current) {
      ensuredRef.current = true;
      convex.mutation(api.bootstrap.ensureUserOne, {}).catch(console.error);
    }
  }, [ctx, convex]);

  const kindergartenId = ctx?.kindergarten?._id ?? null;

  const childrenRaw = useQuery(
    api.children.listByKindergarten,
    kindergartenId ? { kindergartenId: kindergartenId as any } : 'skip',
  );

  const domainsRaw = useQuery(
    api.domains.listWithSkills,
    kindergartenId ? { kindergartenId: kindergartenId as any } : 'skip'
  );

  const mappingsRaw = useQuery(
    api.mappings.getAll,
    kindergartenId ? { kindergartenId: kindergartenId as any } : 'skip',
  );

  const groupCfgRaw = useQuery(
    api.groups.getConfig,
    kindergartenId ? { kindergartenId: kindergartenId as any } : 'skip',
  );

  const setRatingMut = useMutation(api.mappings.setRating);
  const setNoteMut = useMutation(api.mappings.setNote);
  const setGroupCfgMut = useMutation(api.groups.setConfig);
  const createChildMut = useMutation(api.children.create);
  const updateChildMut = useMutation(api.children.update);
  const createDomainMut = useMutation(api.domains.createDomain);
  const addSkillMut = useMutation(api.domains.addSkill);
  const setSkillNoteMut = useMutation(api.mappings.setSkillNote);
  const toggleHiddenSkillMut = useMutation(api.kindergartens.toggleHiddenSkill);
  const updateSkillAgesMut = useMutation(api.kindergartens.updateSkillAges);

  const children: Child[] = (childrenRaw ?? []) as Child[];

  const domains: Domain[] = (domainsRaw ?? []).map((d: any) => ({
    id: d.id,
    name: d.name,
    icon: d.icon,
    color: d.color,
    bg: d.bg,
    skills: d.skills,
    rawSkills: d.rawSkills,
  }));

  const mappings: Mapping = {};
  if (mappingsRaw) {
    for (const r of (mappingsRaw as any).ratings ?? []) {
      if (!mappings[r.childId]) mappings[r.childId] = {};
      if (!mappings[r.childId][r.domainSlug]) mappings[r.childId][r.domainSlug] = { __notes: {} };
      mappings[r.childId][r.domainSlug][r.skillName] = r.rating;
    }
    for (const sn of (mappingsRaw as any).skillNotes ?? []) {
      if (!mappings[sn.childId]) mappings[sn.childId] = {};
      if (!mappings[sn.childId][sn.domainSlug]) mappings[sn.childId][sn.domainSlug] = { __notes: {} };
      if (!mappings[sn.childId][sn.domainSlug].__notes) mappings[sn.childId][sn.domainSlug].__notes = {};
      mappings[sn.childId][sn.domainSlug].__notes![sn.skillName] = sn.note;
    }
    for (const n of (mappingsRaw as any).notes ?? []) {
      if (!mappings[n.childId]) mappings[n.childId] = {};
      if (!mappings[n.childId][n.domainSlug]) mappings[n.childId][n.domainSlug] = {};
      mappings[n.childId][n.domainSlug].__note = n.note;
    }
  }
  const groupConfig: GroupConfig = (groupCfgRaw ?? { maxSize: 6, assignments: {}, dismissed: {} }) as GroupConfig;

  const ready = !!ctx && childrenRaw !== undefined && domainsRaw !== undefined && mappingsRaw !== undefined;

  const updateRating = (childId: ChildId, domainId: string, skill: string, rating: Rating) => {
    if (!kindergartenId) return;
    setRatingMut({
      kindergartenId: kindergartenId as any,
      childId: childId as any,
      domainSlug: domainId,
      skillName: skill,
      rating,
    }).catch(console.error);
    if (rating === 1) {
      currentSmartFill = { childId, domainId, skill };
      notify();
    }
  };

  const updateNote = (childId: ChildId, domainId: string, note: string) => {
    setNoteMut({ childId: childId as any, domainSlug: domainId, note }).catch(console.error);
  };

  const updateSkillNote = (childId: ChildId, domainId: string, skill: string, note: string) => {
    if (!kindergartenId) return;
    setSkillNoteMut({
      kindergartenId: kindergartenId as any,
      childId: childId as any,
      domainSlug: domainId,
      skillName: skill,
      note,
    }).catch(console.error);
  };

  const updateGroupConfig = (config: Partial<GroupConfig>) => {
    if (!kindergartenId) return;
    setGroupCfgMut({
      kindergartenId: kindergartenId as any,
      ...config,
    }).catch(console.error);
  };

  const updateGroupAssignment = (key: string, level: string) => {
    updateGroupConfig({ assignments: { ...groupConfig.assignments, [key]: level } });
  };
  const updateGroupDismissed = (key: string, dismissed: boolean) => {
    updateGroupConfig({ dismissed: { ...groupConfig.dismissed, [key]: dismissed } });
  };
  const updateGroupMaxSize = (n: number) => {
    updateGroupConfig({ maxSize: n });
  };

  const setSmartFill = (sf: { childId: ChildId, domainId: string, skill: string } | null) => {
    currentSmartFill = sf;
    notify();
  };

  const setToast = (msg: string | null) => {
    currentToast = msg;
    notify();
    if (msg) {
      setTimeout(() => {
        if (currentToast === msg) {
          currentToast = null;
          notify();
        }
      }, 2400);
    }
  };

  const setModal = (modal: { title: string, content: React.ReactNode, footer?: React.ReactNode } | null) => {
    currentModal = modal;
    notify();
  };

  const createChild = async (args: any) => {
    if (!kindergartenId || !ctx?.schoolYear?._id) return;
    return createChildMut({
      ...args,
      kindergartenId: kindergartenId as any,
      schoolYearId: ctx.schoolYear._id as any,
    });
  };

  const updateChild = async (args: any) => {
    return updateChildMut(args);
  };

  const updateKgMut = useMutation(api.kindergartens.update);

  const updateKindergarten = async (args: { name?: string; teacher?: string; yearStart?: string }) => {
    if (!kindergartenId) return;
    return updateKgMut({
      kindergartenId: kindergartenId as any,
      name: args.name,
      teacherName: args.teacher,
      schoolYearName: args.yearStart,
    });
  };

  const kindergarten = ctx?.kindergarten
    ? {
        id: ctx.kindergarten._id,
        name: dev_simulateNoGanName ? '' : ctx.kindergarten.name,
        teacher: ctx.teacher?.firstName ?? '',
        yearStart: ctx.schoolYear?.name ?? '',
      }
    : { id: '', name: '', teacher: '', yearStart: '' };

  const toggleHiddenSkill = (skillId: string, hide: boolean) => {
    if (!kindergartenId) return;
    toggleHiddenSkillMut({
      kindergartenId: kindergartenId as any,
      skillId: skillId as any,
      hide
    }).catch(console.error);
  };

  const updateSkillAges = (skillId: string, ages: number[]) => {
    if (!kindergartenId) return;
    updateSkillAgesMut({
      kindergartenId: kindergartenId as any,
      skillId: skillId as any,
      ages
    }).catch(console.error);
  };

  const profile = ctx?.teacher
    ? {
        firstName: ctx.teacher.firstName ?? '',
        lastName: ctx.teacher.lastName,
        email: ctx.teacher.email ?? '',
        plan: (ctx.teacher.plan as 'free' | 'pro' | 'advanced') ?? 'free',
        isSuperUser: !!ctx.teacher.isSuperUser,
        lastPasswordReset: ctx.teacher.lastPasswordReset,
      }
    : null;

  return {
    isSuperUser: !!ctx?.teacher?.isSuperUser,
    profile,
    kindergarten,
    children,
    domains,
    mappings,
    groupConfig,
    smartFill: currentSmartFill,
    toast: currentToast,
    modal: currentModal,
    ready,
    kindergartenId,
    updateRating,
    updateNote,
    updateSkillNote,
    updateGroupConfig,
    updateGroupAssignment,
    updateGroupDismissed,
    updateGroupMaxSize,
    setSmartFill,
    setToast,
    setModal,
    createChild,
    updateChild,
    updateKindergarten,
    createDomain: async (args: any) => createDomainMut(args),
    addSkill: async (args: any) => addSkillMut(args),
    toggleHiddenSkill,
    updateSkillAges,
  };
}
