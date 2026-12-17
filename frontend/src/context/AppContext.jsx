import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { FILES, SEED_FINDINGS } from '../data/files';
import { FIXES } from '../data/fixes';
import { SEED_MEMORIES } from '../data/memories';
import {
  SEED_CONVERSATIONS,
  SEED_NOTIFICATIONS,
  SEED_PROFILE,
  SEED_SETTINGS,
} from '../data/platform';
import { SEED_PROJECTS } from '../data/projects';
import { SEED_REVIEWS } from '../data/reviews';

const STORAGE_KEY = 'safecode_demo_state_v1';
const AppContext = createContext(null);

function buildInitialState() {
  return {
    projects: SEED_PROJECTS.map((p) => ({ ...p, languages: p.languages.map((l) => ({ ...l })), fileIds: [...p.fileIds] })),
    findings: SEED_FINDINGS.map((f) => ({ ...f })),
    reviews: SEED_REVIEWS.map((r) => ({ ...r })),
    memories: SEED_MEMORIES.map((m) => ({ ...m })),
    notifications: SEED_NOTIFICATIONS.map((n) => ({ ...n })),
    profile: { ...SEED_PROFILE, stats: SEED_PROFILE.stats.map((s) => ({ ...s })) },
    settings: { ...SEED_SETTINGS },
    customFiles: [],
    conversations: JSON.parse(JSON.stringify(SEED_CONVERSATIONS)),
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildInitialState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.projects) || !Array.isArray(parsed.findings) || !Array.isArray(parsed.reviews)) {
      return buildInitialState();
    }
    const base = buildInitialState();
    return {
      ...base,
      ...parsed,
      profile: { ...base.profile, ...(parsed.profile || {}) },
      settings: { ...base.settings, ...(parsed.settings || {}) },
      customFiles: Array.isArray(parsed.customFiles) ? parsed.customFiles : [],
      conversations: Array.isArray(parsed.conversations) ? parsed.conversations : base.conversations,
    };
  } catch (error) {
    return buildInitialState();
  }
}

export function AppProvider({ children }) {
  const [state, setState] = useState(loadState);
  const [toasts, setToasts] = useState([]);
  const timers = useRef({});

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      // Storage may be unavailable or full; the prototype keeps working in memory.
    }
  }, [state]);

  useEffect(
    () => () => {
      Object.values(timers.current).forEach((timer) => clearTimeout(timer));
    },
    []
  );

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((item) => item.id !== id));
    if (timers.current[id]) {
      clearTimeout(timers.current[id]);
      delete timers.current[id];
    }
  }, []);

  const toast = useCallback(
    (message, type = 'success', title) => {
      const id = 'toast-' + Date.now() + Math.random().toString(36).slice(2, 6);
      setToasts((current) => [...current.slice(-3), { id, message, type, title }]);
      timers.current[id] = setTimeout(() => dismissToast(id), 4200);
    },
    [dismissToast]
  );

  const filesById = useMemo(() => {
    const map = { ...FILES };
    state.customFiles.forEach((file) => {
      map[file.id] = file;
    });
    return map;
  }, [state.customFiles]);

  const allFiles = useMemo(() => Object.values(filesById), [filesById]);

  const addProject = useCallback(
    (data) => {
      const name = (data.name || '').trim();
      const id = 'prj-' + Date.now().toString(36);
      const language = data.language || 'JavaScript';
      const project = {
        id,
        name,
        description: (data.description || '').trim() || 'No description provided yet.',
        repo: (data.repo || '').trim() || 'workspace/' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
        language,
        languages: [{ name: language, pct: 100 }],
        status: 'Active',
        branch: 'main',
        createdAt: new Date().toISOString().slice(0, 10),
        lastReviewed: null,
        qualityScore: null,
        securityScore: null,
        fileIds: [],
        owner: state.profile.name,
        template: data.template || 'empty',
        zipName: data.zipName || null,
        zipEntries: data.zipEntries || [],
      };
      setState((prev) => ({ ...prev, projects: [project, ...prev.projects] }));
      toast('Project "' + name + '" created. Upload a file to run your first demo review.', 'success', 'Project created');
      return project;
    },
    [state.profile.name, toast]
  );

  const deleteProject = useCallback(
    (projectId) => {
      setState((prev) => {
        if (!prev.projects.some((p) => p.id === projectId)) return prev;
        return {
          ...prev,
          projects: prev.projects.filter((p) => p.id !== projectId),
          findings: prev.findings.filter((f) => f.projectId !== projectId),
          customFiles: prev.customFiles.filter((file) => file.projectId !== projectId),
          memories: prev.memories.map((m) =>
            m.projectId === projectId ? { ...m, projectId: 'global', projectName: 'Archived project' } : m
          ),
        };
      });
      const project = state.projects.find((p) => p.id === projectId);
      if (project) {
        toast('"' + project.name + '" and its findings were removed from the workspace.', 'info', 'Project deleted');
      }
    },
    [state.projects, toast]
  );

  const updateFindingStatus = useCallback(
    (findingId, status) => {
      setState((prev) => {
        const finding = prev.findings.find((f) => f.id === findingId);
        if (!finding) return prev;
        const wasResolved = finding.status === 'resolved';
        const findings = prev.findings.map((f) =>
          f.id === findingId
            ? { ...f, status, resolvedAt: status === 'resolved' ? new Date().toISOString() : undefined }
            : f
        );
        let memories = prev.memories;
        if (status === 'resolved' && !wasResolved) {
          const project = prev.projects.find((p) => p.id === finding.projectId);
          const fix = FIXES[finding.fixId];
          const memory = {
            id: 'MEM-' + Date.now().toString(36).toUpperCase(),
            type: 'fix',
            title: 'Resolved: ' + finding.title,
            description:
              'Accepted remediation "' +
              (fix?.title || 'manual fix') +
              '" for ' +
              finding.fileId +
              ':' +
              finding.line +
              '. The Learning Engine retained this outcome for future demo reviews.',
            projectId: finding.projectId,
            projectName: project?.name || 'Archived project',
            date: new Date().toISOString(),
            tags: ['accepted-fix', finding.category.toLowerCase(), finding.fileId.split('/').pop()],
            recalls: 0,
            confidence: 86,
            sourceFile: finding.fileId,
            live: true,
          };
          memories = [memory, ...prev.memories];
        }
        return { ...prev, findings, memories };
      });
    },
    []
  );

  const registerUpload = useCallback(({ file, findings }) => {
    setState((prev) => ({
      ...prev,
      customFiles: [...prev.customFiles, file],
      findings: [...findings, ...prev.findings],
      projects: prev.projects.map((p) =>
        p.id === file.projectId ? { ...p, fileIds: [...p.fileIds, file.id] } : p
      ),
    }));
  }, []);

  const attachArchive = useCallback((projectId, zipName, entries) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === projectId ? { ...p, zipName, zipEntries: entries } : p)),
    }));
  }, []);

  const addReview = useCallback((review) => {
    setState((prev) => ({ ...prev, reviews: [review, ...prev.reviews] }));
  }, []);

  const addMemory = useCallback((memory) => {
    setState((prev) => ({ ...prev, memories: [memory, ...prev.memories] }));
  }, []);

  const markNotificationRead = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const updateProfile = useCallback(
    (patch) => {
      setState((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));
      toast('Your profile details were saved.', 'success', 'Profile updated');
    },
    [toast]
  );

  const updateSettings = useCallback((patch) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  }, []);

  const setConversations = useCallback((updater) => {
    setState((prev) => ({
      ...prev,
      conversations: typeof updater === 'function' ? updater(prev.conversations) : updater,
    }));
  }, []);

  const resetDemo = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      // ignore
    }
    setState(buildInitialState());
    toast('All demo projects, findings, memories and settings were restored.', 'success', 'Demo data reset');
  }, [toast]);

  const value = useMemo(
    () => ({
      ...state,
      allFiles,
      filesById,
      toasts,
      toast,
      dismissToast,
      addProject,
      deleteProject,
      updateFindingStatus,
      registerUpload,
      attachArchive,
      addReview,
      addMemory,
      markNotificationRead,
      markAllNotificationsRead,
      updateProfile,
      updateSettings,
      setConversations,
      resetDemo,
      getProject: (id) => state.projects.find((p) => p.id === id),
      getFile: (id) => filesById[id],
      getFix: (fixId) => FIXES[fixId],
    }),
    [
      state,
      allFiles,
      filesById,
      toasts,
      toast,
      dismissToast,
      addProject,
      deleteProject,
      updateFindingStatus,
      registerUpload,
      attachArchive,
      addReview,
      addMemory,
      markNotificationRead,
      markAllNotificationsRead,
      updateProfile,
      updateSettings,
      setConversations,
      resetDemo,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider');
  return context;
}
