export default {
  name: "Meeting Minutes Generator",
  description: "Automatically transcribe and summarize meeting discussions into actionable items",
  version: "1.0.0",
  
  // App configuration
  app: {
    title: "Meeting Minutes Generator",
    subtitle: "AI-Powered Meeting Intelligence",
    theme: {
      primaryColor: "#3B82F6",
      secondaryColor: "#10B981", 
      accentColor: "#F59E0B",
      backgroundColor: "#F8FAFC",
      textColor: "#1E293B"
    },
    layout: "dashboard",
    navigation: "sidebar"
  },

  // Pages configuration
  pages: [
    {
      name: "Dashboard",
      path: "/",
      component: "Dashboard",
      icon: "home",
      description: "Overview of recent meetings and action items"
    },
    {
      name: "Upload Meeting",
      path: "/upload",
      component: "MeetingUpload",
      icon: "upload",
      description: "Upload new meeting recordings for processing"
    },
    {
      name: "Meetings",
      path: "/meetings",
      component: "MeetingsList",
      icon: "calendar",
      description: "View all meetings and their status"
    },
    {
      name: "Action Items",
      path: "/action-items",
      component: "ActionItems",
      icon: "check-circle",
      description: "Manage and track action items"
    },
    {
      name: "Transcripts",
      path: "/transcripts",
      component: "Transcripts",
      icon: "document-text",
      description: "View meeting transcripts and summaries"
    },
    {
      name: "Settings",
      path: "/settings",
      component: "Settings",
      icon: "cog",
      description: "Configure application settings"
    }
  ],

  // Components configuration
  components: {
    forms: {
      style: "modern",
      validation: "realtime",
      submitButton: "primary"
    },
    tables: {
      style: "striped",
      pagination: true,
      sorting: true,
      filtering: true
    },
    cards: {
      style: "elevated",
      corners: "rounded"
    },
    buttons: {
      style: "modern",
      size: "medium"
    }
  },

  // API integration
  api: {
    baseUrl: process.env.REACT_APP_API_URL || "http://localhost:3001",
    endpoints: {
      meetings: "/api/meetings",
      upload: "/api/meetings/upload",
      actionItems: "/api/action-items",
      transcripts: "/api/transcripts",
      summaries: "/api/summaries"
    },
    auth: {
      type: "none" // For demo purposes
    }
  },

  // Features
  features: {
    fileUpload: {
      enabled: true,
      maxSize: "100MB",
      acceptedTypes: [".mp3", ".wav", ".m4a", ".mp4", ".mov"],
      dragAndDrop: true
    },
    realTimeUpdates: {
      enabled: true,
      method: "polling",
      interval: 5000
    },
    notifications: {
      enabled: true,
      position: "top-right"
    },
    darkMode: {
      enabled: true,
      default: false
    },
    export: {
      enabled: true,
      formats: ["pdf", "docx", "json"]
    }
  },

  // Database schema mapping for forms
  models: {
    Meeting: {
      fields: {
        title: { type: "text", required: true, label: "Meeting Title" },
        description: { type: "textarea", label: "Description" },
        audioFile: { type: "file", required: true, label: "Audio Recording" },
        status: { type: "select", options: ["uploaded", "processing", "completed", "failed"] }
      }
    },
    ActionItem: {
      fields: {
        title: { type: "text", required: true, label: "Task Title" },
        description: { type: "textarea", label: "Description" },
        assignee: { type: "text", label: "Assigned To" },
        priority: { type: "select", options: ["low", "medium", "high", "urgent"], default: "medium" },
        dueDate: { type: "date", label: "Due Date" },
        status: { type: "select", options: ["pending", "in_progress", "completed", "cancelled"], default: "pending" }
      }
    }
  }
};