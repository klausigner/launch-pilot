import {
  useQuery,
  useMutation,
  useQueryClient,
  useInfiniteQuery,
} from "@tanstack/react-query";
import apiClient from "../services/apiClient";

// ===== LAUNCHES QUERIES =====

export const useLaunches = (filters = {}) => {
  return useQuery({
    queryKey: ["launches", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.status) params.append("status", filters.status);
      if (filters.search) params.append("search", filters.search);
      if (filters.sort) params.append("sort", filters.sort);
      if (filters.page) params.append("page", filters.page);
      if (filters.limit) params.append("limit", filters.limit);

      const response = await apiClient.get(`/launches?${params.toString()}`);
      const data = response.data.data;

      // Handle paginated response
      if (data?.launches && data?.pagination) {
        return {
          launches: Array.isArray(data.launches) ? data.launches : [],
          pagination: data.pagination,
        };
      }

      // Handle non-paginated response
      return {
        launches: Array.isArray(data) ? data : data?.launches || [],
        pagination: null,
      };
    },
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
  });
};

export const useLaunchDetail = (launchId) => {
  return useQuery({
    queryKey: ["launches", launchId],
    queryFn: async () => {
      if (!launchId) {
        throw new Error("Launch ID is required");
      }
      const response = await apiClient.get(`/launches/${launchId}`);
      // Backend returns { success: true, data: { launch, plan } }
      const data = response.data.data;
      // Merge plan into launch object for easier access
      if (data?.launch && data?.plan) {
        return { ...data.launch, plan: data.plan };
      }
      // Fallback: return launch if it exists, otherwise return data as-is
      return data?.launch || data;
    },
    enabled: !!launchId,
    staleTime: 1000 * 60 * 5,
  });
};

export const useCreateLaunch = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (launchData) => {
      const response = await apiClient.post("/launches", launchData);
      return response.data.data;
    },
    onMutate: async (newLaunch) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["launches"] });

      // Snapshot the previous value
      const previousLaunches = queryClient.getQueryData(["launches"]);

      // Optimistically update to the new value
      queryClient.setQueryData(["launches"], (old) => {
        const oldArray = Array.isArray(old) ? old : [];
        // Create a temporary launch object with optimistic data
        const optimisticLaunch = {
          ...newLaunch,
          _id: `temp-${Date.now()}`,
          createdAt: new Date().toISOString(),
          status: newLaunch.status || "draft",
        };
        return [...oldArray, optimisticLaunch];
      });

      // Return a context object with the snapshotted value
      return { previousLaunches };
    },
    onError: (err, newLaunch, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousLaunches) {
        queryClient.setQueryData(["launches"], context.previousLaunches);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["launches"] });
    },
  });
};

export const useUpdateLaunch = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ launchId, data }) => {
      const response = await apiClient.put(`/launches/${launchId}`, data);
      return response.data.data;
    },
    onMutate: async ({ launchId, data }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["launches", launchId] });
      await queryClient.cancelQueries({ queryKey: ["launches"] });

      // Snapshot the previous values
      const previousLaunch = queryClient.getQueryData(["launches", launchId]);
      const previousLaunches = queryClient.getQueryData(["launches"]);

      // Optimistically update the launch detail
      if (previousLaunch) {
        queryClient.setQueryData(["launches", launchId], (old) => ({
          ...old,
          ...data,
        }));
      }

      // Optimistically update in the list
      queryClient.setQueryData(["launches"], (old) => {
        if (!Array.isArray(old)) return old;
        return old.map((launch) =>
          launch._id === launchId || launch.id === launchId
            ? { ...launch, ...data }
            : launch
        );
      });

      return { previousLaunch, previousLaunches };
    },
    onError: (err, variables, context) => {
      // Roll back on error
      if (context?.previousLaunch) {
        queryClient.setQueryData(
          ["launches", variables.launchId],
          context.previousLaunch
        );
      }
      if (context?.previousLaunches) {
        queryClient.setQueryData(["launches"], context.previousLaunches);
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["launches", variables.launchId],
      });
      queryClient.invalidateQueries({ queryKey: ["launches"] });
    },
  });
};

export const useDeleteLaunch = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (launchId) => {
      await apiClient.delete(`/launches/${launchId}`);
    },
    onMutate: async (launchId) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["launches"] });

      // Snapshot the previous value
      const previousLaunches = queryClient.getQueryData(["launches"]);

      // Optimistically remove the launch
      queryClient.setQueryData(["launches"], (old) => {
        if (!Array.isArray(old)) return old;
        return old.filter(
          (launch) => launch._id !== launchId && launch.id !== launchId
        );
      });

      return { previousLaunches };
    },
    onError: (err, launchId, context) => {
      // Roll back on error
      if (context?.previousLaunches) {
        queryClient.setQueryData(["launches"], context.previousLaunches);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["launches"] });
    },
  });
};

// ===== PARTNERS QUERIES =====

export const usePartners = (filters = {}) => {
  return useQuery({
    queryKey: ["partners", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.service) params.append("service", filters.service);
      if (filters.search) params.append("search", filters.search);
      if (filters.sort) params.append("sort", filters.sort);
      if (filters.page) params.append("page", filters.page);
      if (filters.limit) params.append("limit", filters.limit);

      const response = await apiClient.get(`/partners?${params.toString()}`);
      const data = response.data.data;

      // Handle paginated response
      if (data?.partners && data?.pagination) {
        return {
          partners: Array.isArray(data.partners) ? data.partners : [],
          pagination: data.pagination,
        };
      }

      // Handle non-paginated response
      return {
        partners: Array.isArray(data) ? data : data?.partners || [],
        pagination: null,
      };
    },
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
  });
};

export const usePartnerDetail = (partnerId) => {
  return useQuery({
    queryKey: ["partners", partnerId],
    queryFn: async () => {
      const response = await apiClient.get(`/partners/${partnerId}`);
      return response.data.data;
    },
    enabled: !!partnerId,
    staleTime: 1000 * 60 * 5,
  });
};

export const useCheckPartnerStatus = () => {
  return useQuery({
    queryKey: ["partnerStatus"],
    queryFn: async () => {
      try {
        // Get current user first
        const userResponse = await apiClient.get("/auth/me");
        const userId = userResponse.data.data.user._id;

        // Get all partners and check if current user has one
        const partnersResponse = await apiClient.get("/partners");
        const partners = Array.isArray(partnersResponse.data.data)
          ? partnersResponse.data.data
          : partnersResponse.data.data?.partners || [];

        const userPartner = partners.find(
          (p) => p.userId?._id === userId || p.userId === userId
        );

        if (userPartner) {
          return { isPartner: true, partner: userPartner };
        }
        return { isPartner: false, partner: null };
      } catch (error) {
        return { isPartner: false, partner: null };
      }
    },
    staleTime: 1000 * 60 * 5,
  });
};

export const useCreatePartnerProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (partnerData) => {
      const response = await apiClient.post("/partners", partnerData);
      return response.data.data;
    },
    onSuccess: () => {
      // Invalidate all related queries
      queryClient.invalidateQueries({ queryKey: ["partnerStatus"] });
      queryClient.invalidateQueries({ queryKey: ["partners"] });
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
      // Force refetch
      queryClient.refetchQueries({ queryKey: ["partners"] });
      queryClient.refetchQueries({ queryKey: ["partnerStatus"] });
    },
  });
};

// ===== TASKS QUERIES =====

export const useTasks = (launchId) => {
  return useQuery({
    queryKey: ["tasks", launchId],
    queryFn: async () => {
      const response = await apiClient.get(`/tasks?launchId=${launchId}`);
      // API returns array directly
      const data = response.data.data;
      return Array.isArray(data) ? data : [];
    },
    enabled: !!launchId,
    staleTime: 1000 * 60 * 2,
  });
};

export const useCreateTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ launchId, taskData }) => {
      const response = await apiClient.post("/tasks", {
        launchId,
        ...taskData,
      });
      return response.data.data;
    },
    onMutate: async ({ launchId, taskData }) => {
      await queryClient.cancelQueries({ queryKey: ["tasks", launchId] });

      const previousTasks = queryClient.getQueryData(["tasks", launchId]);

      queryClient.setQueryData(["tasks", launchId], (old) => {
        const oldArray = Array.isArray(old) ? old : [];
        const optimisticTask = {
          ...taskData,
          _id: `temp-${Date.now()}`,
          launchId,
          createdAt: new Date().toISOString(),
          status: taskData.status || "todo",
        };
        return [...oldArray, optimisticTask];
      });

      return { previousTasks };
    },
    onError: (err, variables, context) => {
      if (context?.previousTasks) {
        queryClient.setQueryData(
          ["tasks", variables.launchId],
          context.previousTasks
        );
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["tasks", variables.launchId],
      });
    },
  });
};

export const useUpdateTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ launchId, taskId, data }) => {
      const response = await apiClient.put(
        `/launches/${launchId}/tasks/${taskId}`,
        data
      );
      return response.data.data;
    },
    onMutate: async ({ launchId, taskId, data }) => {
      await queryClient.cancelQueries({ queryKey: ["tasks", launchId] });

      const previousTasks = queryClient.getQueryData(["tasks", launchId]);

      queryClient.setQueryData(["tasks", launchId], (old) => {
        if (!Array.isArray(old)) return old;
        return old.map((task) =>
          task._id === taskId || task.id === taskId
            ? { ...task, ...data }
            : task
        );
      });

      return { previousTasks };
    },
    onError: (err, variables, context) => {
      if (context?.previousTasks) {
        queryClient.setQueryData(
          ["tasks", variables.launchId],
          context.previousTasks
        );
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["tasks", variables.launchId],
      });
    },
  });
};

export const useDeleteTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ launchId, taskId }) => {
      await apiClient.delete(`/tasks/${taskId}`);
    },
    onMutate: async ({ launchId, taskId }) => {
      await queryClient.cancelQueries({ queryKey: ["tasks", launchId] });

      const previousTasks = queryClient.getQueryData(["tasks", launchId]);

      queryClient.setQueryData(["tasks", launchId], (old) => {
        if (!Array.isArray(old)) return old;
        return old.filter((task) => task._id !== taskId && task.id !== taskId);
      });

      return { previousTasks };
    },
    onError: (err, variables, context) => {
      if (context?.previousTasks) {
        queryClient.setQueryData(
          ["tasks", variables.launchId],
          context.previousTasks
        );
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["tasks", variables.launchId],
      });
    },
  });
};

export const useAddTaskComment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ taskId, text }) => {
      const response = await apiClient.post(`/tasks/${taskId}/comments`, {
        text,
      });
      return response.data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });
};

export const useReorderTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ taskId, newPosition }) => {
      const response = await apiClient.patch(`/tasks/${taskId}/position`, {
        position: newPosition,
      });
      return response.data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });
};

// ===== ANALYTICS QUERIES =====

export const useLaunchAnalytics = (launchId) => {
  return useQuery({
    queryKey: ["analytics", launchId],
    queryFn: async () => {
      const response = await apiClient.get(`/launches/${launchId}/analytics`);
      return response.data.data;
    },
    enabled: !!launchId,
    staleTime: 1000 * 60 * 5,
  });
};

export const useDashboardAnalytics = (days = 30) => {
  return useQuery({
    queryKey: ["analytics", "dashboard", days],
    queryFn: async () => {
      const response = await apiClient.get(`/analytics/dashboard?days=${days}`);
      return response.data.data;
    },
    staleTime: 1000 * 60 * 5,
  });
};

// ===== CONTENT GENERATION QUERIES =====

export const useGenerateContent = () => {
  return useMutation({
    mutationFn: async ({ launchId, contentType, context }) => {
      const response = await apiClient.post(
        `/launches/${launchId}/generate-content`,
        {
          contentType,
          context,
        }
      );
      return response.data.data;
    },
  });
};

// ===== AI PLANNING QUERIES =====

export const useGenerateLaunchPlan = () => {
  return useMutation({
    mutationFn: async ({ productName, description, targetMarket }) => {
      const response = await apiClient.post("/launches/generate-plan", {
        productName,
        description,
        targetMarket,
      });
      return response.data.data;
    },
  });
};

// ===== USER/PROFILE QUERIES =====

export const useCurrentUser = () => {
  return useQuery({
    queryKey: ["currentUser"],
    queryFn: async () => {
      const response = await apiClient.get("/auth/me");
      return response.data.data;
    },
    staleTime: 1000 * 60 * 10,
  });
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userData) => {
      const response = await apiClient.put("/users/profile", userData);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
    },
  });
};

// ===== DRAFTS QUERIES =====

export const useDrafts = (launchId) => {
  return useQuery({
    queryKey: ["drafts", launchId],
    queryFn: async () => {
      const response = await apiClient.get(
        `/drafts/launches/${launchId}/drafts`
      );
      const data = response.data.data;
      return Array.isArray(data) ? data : [];
    },
    enabled: !!launchId,
    staleTime: 1000 * 60 * 5,
  });
};

export const useDraftDetail = (draftId) => {
  return useQuery({
    queryKey: ["drafts", draftId],
    queryFn: async () => {
      const response = await apiClient.get(`/drafts/${draftId}`);
      return response.data.data;
    },
    enabled: !!draftId,
    staleTime: 1000 * 60 * 5,
  });
};

export const useCreateDraft = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ launchId, platform, generateWithAI = false }) => {
      const response = await apiClient.post(
        `/drafts/launches/${launchId}/drafts`,
        {
          platform,
          generateWithAI,
        }
      );
      return response.data.data;
    },
    onMutate: async ({ launchId, platform, generateWithAI }) => {
      await queryClient.cancelQueries({ queryKey: ["drafts", launchId] });

      const previousDrafts = queryClient.getQueryData(["drafts", launchId]);

      queryClient.setQueryData(["drafts", launchId], (old) => {
        const oldArray = Array.isArray(old) ? old : [];
        const optimisticDraft = {
          _id: `temp-${Date.now()}`,
          launchId,
          platform,
          generateWithAI,
          status: "draft",
          createdAt: new Date().toISOString(),
          content: {},
        };
        return [...oldArray, optimisticDraft];
      });

      return { previousDrafts };
    },
    onError: (err, variables, context) => {
      if (context?.previousDrafts) {
        queryClient.setQueryData(
          ["drafts", variables.launchId],
          context.previousDrafts
        );
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["drafts", variables.launchId],
      });
    },
  });
};

export const useUpdateDraft = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ draftId, data }) => {
      const response = await apiClient.patch(`/drafts/${draftId}`, data);
      return response.data.data;
    },
    onMutate: async ({ draftId, data }) => {
      // Cancel queries for all draft lists
      await queryClient.cancelQueries({ queryKey: ["drafts"] });

      // Get all draft queries to update
      const queryCache = queryClient.getQueryCache();
      const draftQueries = queryCache.findAll({ queryKey: ["drafts"] });

      const previousData = {};
      draftQueries.forEach((query) => {
        previousData[query.queryKey.join("-")] = query.state.data;
        if (Array.isArray(query.state.data)) {
          queryClient.setQueryData(query.queryKey, (old) => {
            if (!Array.isArray(old)) return old;
            return old.map((draft) =>
              draft._id === draftId || draft.id === draftId
                ? { ...draft, ...data }
                : draft
            );
          });
        }
      });

      return { previousData };
    },
    onError: (err, variables, context) => {
      // Rollback all draft queries
      if (context?.previousData) {
        Object.entries(context.previousData).forEach(([key, data]) => {
          const queryKey = key.split("-");
          queryClient.setQueryData(queryKey, data);
        });
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["drafts"] });
      queryClient.invalidateQueries({
        queryKey: ["drafts", variables.draftId],
      });
    },
  });
};

export const useDeleteDraft = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ draftId, launchId }) => {
      await apiClient.delete(`/drafts/${draftId}`);
    },
    onMutate: async ({ draftId, launchId }) => {
      await queryClient.cancelQueries({ queryKey: ["drafts", launchId] });
      await queryClient.cancelQueries({ queryKey: ["drafts"] });

      const previousDrafts = queryClient.getQueryData(["drafts", launchId]);

      queryClient.setQueryData(["drafts", launchId], (old) => {
        if (!Array.isArray(old)) return old;
        return old.filter(
          (draft) => draft._id !== draftId && draft.id !== draftId
        );
      });

      return { previousDrafts };
    },
    onError: (err, variables, context) => {
      if (context?.previousDrafts) {
        queryClient.setQueryData(
          ["drafts", variables.launchId],
          context.previousDrafts
        );
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["drafts", variables.launchId],
      });
      queryClient.invalidateQueries({ queryKey: ["drafts"] });
    },
  });
};

export const useRegenerateDraft = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (draftId) => {
      const response = await apiClient.post(`/drafts/${draftId}/regenerate`);
      return response.data.data;
    },
    onSuccess: (_, draftId) => {
      queryClient.invalidateQueries({ queryKey: ["drafts"] });
      queryClient.invalidateQueries({ queryKey: ["drafts", draftId] });
    },
  });
};

export const usePublishDraft = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (draftId) => {
      const response = await apiClient.post(`/drafts/${draftId}/publish`);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["drafts"] });
    },
  });
};

// ===== LAUNCH PAGES QUERIES =====

export const useLaunchPageBySlug = (slug) => {
  return useQuery({
    queryKey: ["launchPages", "slug", slug],
    queryFn: async () => {
      const response = await apiClient.get(`/launch-pages/${slug}`);
      return response.data.data;
    },
    enabled: !!slug,
    staleTime: 1000 * 60 * 5,
  });
};

export const useLaunchPageById = (pageId) => {
  return useQuery({
    queryKey: ["launchPages", pageId],
    queryFn: async () => {
      const response = await apiClient.get(`/launch-pages/id/${pageId}`);
      return response.data.data;
    },
    enabled: !!pageId,
    staleTime: 1000 * 60 * 5,
  });
};

export const useCreateLaunchPage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ launchId, customUrl, content, theme, seo }) => {
      const response = await apiClient.post("/launch-pages", {
        launchId,
        customUrl,
        content,
        theme,
        seo,
      });
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["launchPages"] });
    },
  });
};

export const useUpdateLaunchPage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ pageId, data }) => {
      const response = await apiClient.patch(`/launch-pages/${pageId}`, data);
      return response.data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["launchPages", variables.pageId],
      });
      queryClient.invalidateQueries({ queryKey: ["launchPages"] });
    },
  });
};

export const usePublishLaunchPage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (pageId) => {
      const response = await apiClient.post(`/launch-pages/${pageId}/publish`);
      return response.data.data;
    },
    onSuccess: (_, pageId) => {
      queryClient.invalidateQueries({ queryKey: ["launchPages", pageId] });
      queryClient.invalidateQueries({ queryKey: ["launchPages"] });
    },
  });
};

export const useSubscribeToLaunchPage = () => {
  return useMutation({
    mutationFn: async ({ slug, email, name }) => {
      const response = await apiClient.post(`/launch-pages/${slug}/subscribe`, {
        email,
        name,
      });
      return response.data.data;
    },
  });
};

export const useGetLaunchPageSubscribers = (pageId) => {
  return useQuery({
    queryKey: ["launchPages", pageId, "subscribers"],
    queryFn: async () => {
      const response = await apiClient.get(
        `/launch-pages/${pageId}/subscribers`
      );
      return response.data.data;
    },
    enabled: !!pageId,
    staleTime: 1000 * 60 * 5,
  });
};

export const useNotifyLaunchPageSubscribers = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (pageId) => {
      const response = await apiClient.post(`/launch-pages/${pageId}/notify`);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["launchPages"] });
    },
  });
};

// ===== ASSIGNMENTS QUERIES =====

export const useAssignments = (filters = {}) => {
  return useQuery({
    queryKey: ["assignments", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.launchId) params.append("launchId", filters.launchId);
      if (filters.partnerId) params.append("partnerId", filters.partnerId);
      if (filters.status) params.append("status", filters.status);

      const response = await apiClient.get(
        `/partners/assignments?${params.toString()}`
      );
      const data = response.data.data;
      return Array.isArray(data) ? data : [];
    },
    staleTime: 1000 * 60 * 5,
  });
};

export const useCreateAssignment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      partnerId,
      launchId,
      service,
      budget,
      deliverables,
      timeline,
    }) => {
      const response = await apiClient.post(
        `/partners/${partnerId}/assignments`,
        {
          launchId,
          service,
          budget,
          deliverables,
          timeline,
        }
      );
      return response.data.data;
    },
    onMutate: async (newAssignment) => {
      await queryClient.cancelQueries({ queryKey: ["assignments"] });

      const previousAssignments = queryClient.getQueryData(["assignments"]);

      queryClient.setQueryData(["assignments"], (old) => {
        const oldArray = Array.isArray(old) ? old : [];
        const optimisticAssignment = {
          ...newAssignment,
          _id: `temp-${Date.now()}`,
          partnerId: newAssignment.partnerId,
          launchId: newAssignment.launchId,
          service: newAssignment.service,
          budget: newAssignment.budget,
          deliverables: newAssignment.deliverables || [],
          timeline: newAssignment.timeline,
          status: "pending",
          createdAt: new Date().toISOString(),
        };
        return [...oldArray, optimisticAssignment];
      });

      return { previousAssignments };
    },
    onError: (err, variables, context) => {
      if (context?.previousAssignments) {
        queryClient.setQueryData(["assignments"], context.previousAssignments);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assignments"] });
    },
  });
};

export const useUpdateAssignmentStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ assignmentId, status }) => {
      const response = await apiClient.patch(
        `/partners/assignments/${assignmentId}/status`,
        {
          status,
        }
      );
      return response.data.data;
    },
    onMutate: async ({ assignmentId, status }) => {
      await queryClient.cancelQueries({ queryKey: ["assignments"] });

      const previousAssignments = queryClient.getQueryData(["assignments"]);

      queryClient.setQueryData(["assignments"], (old) => {
        if (!Array.isArray(old)) return old;
        return old.map((assignment) =>
          assignment._id === assignmentId || assignment.id === assignmentId
            ? { ...assignment, status }
            : assignment
        );
      });

      return { previousAssignments };
    },
    onError: (err, variables, context) => {
      if (context?.previousAssignments) {
        queryClient.setQueryData(["assignments"], context.previousAssignments);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assignments"] });
    },
  });
};

export const useAddAssignmentCommunication = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ assignmentId, message }) => {
      const response = await apiClient.post(
        `/partners/assignments/${assignmentId}/communication`,
        {
          message,
        }
      );
      return response.data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["assignments"] });
    },
  });
};

export const useSubmitAssignmentReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ assignmentId, rating, comment }) => {
      const response = await apiClient.post(
        `/partners/assignments/${assignmentId}/review`,
        {
          rating,
          comment,
        }
      );
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assignments"] });
    },
  });
};
