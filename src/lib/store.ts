import { create } from 'zustand';
import { User, Notification } from './types';

interface AppState {
  currentUser: User | null;
  notifications: Notification[];
  activeView: string;
  sidebarCollapsed: boolean;
  simulatedRole: string | null;
  wsConnected: boolean;
  wsInstance: WebSocket | null;
  globalSelectedAssetId: number | null;
  setGlobalSelectedAssetId: (id: number | null) => void;

  setCurrentUser: (user: User | null) => void;
  setNotifications: (notifs: Notification[]) => void;
  addNotification: (notif: Notification) => void;
  setActiveView: (view: string) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setSimulatedRole: (role: string | null) => void;
  setWsConnected: (connected: boolean) => void;
  
  initWebSocket: () => void;
  closeWebSocket: () => void;
  logout: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  currentUser: null,
  notifications: [],
  activeView: 'dashboard',
  sidebarCollapsed: false,
  simulatedRole: null,
  wsConnected: false,
  wsInstance: null,
  globalSelectedAssetId: null,
  setGlobalSelectedAssetId: (id) => set({ globalSelectedAssetId: id }),

  setCurrentUser: (user) => {
    set({ currentUser: user });
    if (user) {
      // Re-initialize WebSocket connection with new user auth session
      get().initWebSocket();
    } else {
      get().closeWebSocket();
    }
  },
  
  setNotifications: (notifs) => set({ notifications: notifs }),
  
  addNotification: (notif) => set((state) => ({ 
    notifications: [notif, ...state.notifications] 
  })),

  setActiveView: (view) => set({ activeView: view }),
  
  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
  
  setSimulatedRole: (role) => set({ simulatedRole: role }),
  
  setWsConnected: (connected) => set({ wsConnected: connected }),

  initWebSocket: () => {
    // Prevent duplicate connections
    if (get().wsInstance) return;

    const token = localStorage.getItem('accessToken');
    if (!token) return;

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//localhost:8000/ws/${token}`;
    
    console.log(`Connecting to WebSocket at: ${wsUrl}`);
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      console.log('WebSocket connection successfully opened.');
      set({ wsConnected: true, wsInstance: ws });
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log('WebSocket event received:', data);
        
        // Structure notification item
        const newNotif: Notification = {
          id: data.id || Math.floor(Math.random() * 100000),
          user_id: get().currentUser?.id || 0,
          type: data.type || 'info',
          message: data.message || '',
          read: false,
          created_at: data.created_at || new Date().toISOString()
        };
        
        // Prepend new notification to the store list
        get().addNotification(newNotif);
        
        // Raise system sound or native browser alert (optional)
      } catch (err) {
        console.error('Error parsing WS message:', err);
      }
    };

    ws.onclose = () => {
      console.log('WebSocket connection closed.');
      set({ wsConnected: false, wsInstance: null });
      // Attempt reconnect after 5s if user is still logged in
      if (localStorage.getItem('accessToken')) {
        setTimeout(() => {
          if (localStorage.getItem('accessToken')) {
            get().initWebSocket();
          }
        }, 5000);
      }
    };

    ws.onerror = (err) => {
      console.error('WebSocket connection error:', err);
      ws.close();
    };
  },

  closeWebSocket: () => {
    const ws = get().wsInstance;
    if (ws) {
      ws.close();
    }
    set({ wsInstance: null, wsConnected: false });
  },

  logout: () => {
    get().closeWebSocket();
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('currentUser');
    set({
      currentUser: null,
      notifications: [],
      activeView: 'dashboard',
      simulatedRole: null
    });
  }
}));
