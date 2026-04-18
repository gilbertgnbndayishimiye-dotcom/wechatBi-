import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Wifi, 
  Bluetooth, 
  Layout, 
  Database, 
  ShieldCheck, 
  MessageSquare, 
  Share2, 
  Terminal, 
  Cpu, 
  Smartphone,
  Info,
  ChevronRight,
  Send,
  Lock,
  Zap,
  CheckCircle2,
  HardDrive,
  Globe,
  Settings,
  MonitorSmartphone,
  Apple,
  User,
  Mail,
  Phone
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Multi-Language Support ---

const TRANSLATIONS = {
  en: {
    title: "WeChatBi",
    subtitle: "OFFLINE MESH",
    description: "Android P2P Communication System",
    mesh_active: "BLE MESH ACTIVE",
    direct_ready: "DIRECT P2P READY",
    nav_visualizer: "Mesh Visualizer",
    nav_structure: "Android Structure",
    nav_architecture: "System Design",
    btn_broadcast: "Trigger Broadcast",
    logs_title: "Network Logs",
    mesh_layer: "Mesh Network Layer",
    mesh_desc: "Real-time simulation of multi-hop message propagation",
    node_protocols: "Node Protocols",
    smart_switch: "HYBRID SMART SWITCH",
    smart_desc: "App auto-detects Wi-Fi Direct (200m) or BT Classic (100m) based on peer stability.",
    security_title: "Offline Security",
    security_desc: "WeChatBi uses Zero-Trust architecture. Devices never store plaintext.",
    latency: "Latency (P2P)",
    max_range: "Max Range (Hop 1)",
    mesh_limit: "Mesh Limit",
    nodes: "Nodes",
    storage_title: "Room & AES Storage",
    storage_desc: "Ensures local message history is indexed for search but cryptographically locked.",
    loop_detection: "Auto-Relay Loop Detection",
    loop_desc: "MeshRouter uses ConcurrentHashMap and Message TTL to prevent recursive broadcasting.",
    device_version: "Device Version",
    lang_switch: "Switch Language"
  },
  zh: {
    title: "微聊网",
    subtitle: "离线网格",
    description: "安卓 P2P 通信系统",
    mesh_active: "蓝牙网格激活",
    direct_ready: "直接 P2P 就绪",
    nav_visualizer: "网络可视化",
    nav_structure: "安卓架构",
    nav_architecture: "系统设计",
    btn_broadcast: "触发广播",
    logs_title: "网络日志",
    mesh_layer: "网格网络层",
    mesh_desc: "多跳消息传播的实时模拟",
    node_protocols: "节点协议",
    smart_switch: "混合智能切换",
    smart_desc: "应用程序根据点对点稳定性自动检测 Wi-Fi 直连或经典蓝牙。",
    security_title: "离线安全",
    security_desc: "微聊网使用零信任架构。设备从不存储明文。",
    latency: "延迟 (P2P)",
    max_range: "最大范围 (第1跳)",
    mesh_limit: "网格上限",
    nodes: "节点",
    storage_title: "Room 和 AES 存储",
    storage_desc: "确保本地消息历史记录已建立索引供搜索，但已加密锁定。",
    loop_detection: "自动中继环路检测",
    loop_desc: "MeshRouter 使用 ConcurrentHashMap 和消息 TTL 来防止递归广播。",
    device_version: "设备版本",
    lang_switch: "切换语言"
  },
  fr: {
    title: "WeChatBi",
    subtitle: "RÉSEAU MESH",
    description: "Système de Communication P2P Android",
    mesh_active: "BLE MESH ACTIF",
    direct_ready: "P2P DIRECT PRÊT",
    nav_visualizer: "Visualiseur Mesh",
    nav_structure: "Structure Android",
    nav_architecture: "Conception Système",
    btn_broadcast: "Déclencher Diffusion",
    logs_title: "Logs Réseau",
    mesh_layer: "Couche Réseau Mesh",
    mesh_desc: "Simulation en temps réel de la propagation de messages multi-sauts",
    node_protocols: "Protocoles de Nœud",
    smart_switch: "COMMUTATEUR HYBRIDE SMART",
    smart_desc: "L'application détecte automatiquement le Wi-Fi Direct ou le Bluetooth.",
    security_title: "Sécurité Hors-ligne",
    security_desc: "WeChatBi utilise une architecture Zero-Trust.",
    latency: "Latence (P2P)",
    max_range: "Portée Max (Saut 1)",
    mesh_limit: "Limite Mesh",
    nodes: "Nœuds",
    storage_title: "Stockage Room & AES",
    storage_desc: "Historique local chiffré et indexé.",
    loop_detection: "Détection de Boucle Auto",
    loop_desc: "Empêche la diffusion récursive.",
    device_version: "Version Appareil",
    lang_switch: "Changer Langue"
  },
  rn: {
    title: "WeChatBi",
    subtitle: "MESH YO HANZE",
    description: "Ubuhinga bwa P2P bwa Android",
    mesh_active: "BLE MESH IRAKORA",
    direct_ready: "DIRECT P2P YITEGUYE",
    nav_visualizer: "Kugaragaza Mesh",
    nav_structure: "Imiterere ya Android",
    nav_architecture: "Ishusho y'uburyo",
    btn_broadcast: "Gutangiza Ikwirakwiza",
    logs_title: "Ivyandikwa vy'umuyoboro",
    mesh_layer: "Urwego rw'umuyoboro wa Mesh",
    mesh_desc: "Simulation y'ukwirakwizwa ry'ubutumwa mu gihe nyacyo",
    node_protocols: "Ingingo z'ibanze",
    smart_switch: "Guhindura Hybrid Smart",
    smart_desc: "App imenya Wi-Fi Direct (200m) canke BT Classic (100m) habaye umutekano.",
    security_title: "Umutekano wo hanze",
    security_desc: "WeChatBi ikoresha Zero-Trust. Ibikoresho ntibibika plaintext.",
    latency: "Guteba (P2P)",
    max_range: "Intera nini (Saut 1)",
    mesh_limit: "Imbibi za Mesh",
    nodes: "Node",
    storage_title: "Ububiko bwa Room & AES",
    storage_desc: "Ivandikwa vy'ubutumwa bibikwa neza.",
    loop_detection: "Auto-Relay Loop Detection",
    loop_desc: "MeshRouter ikoresha ConcurrentHashMap.",
    device_version: "Inyandiko y'igikoresho",
    lang_switch: "Hindura Ururimi"
  },
  sw: {
    title: "WeChatBi",
    subtitle: "MESH YA NJE",
    description: "Mfumo wa Mawasiliano wa P2P wa Android",
    mesh_active: "BLE MESH IMEWASHWA",
    direct_ready: "DIRECT P2P IMEENDA",
    nav_visualizer: "Muonekano wa Mesh",
    nav_structure: "Muundo wa Android",
    nav_architecture: "Ubunifu wa Mfumo",
    btn_broadcast: "Anzisha Matangazo",
    logs_title: "Logi za Mtandao",
    mesh_layer: "Tabaka la Mtandao wa Mesh",
    mesh_desc: "Uigaji wa wakati halisi wa uenezaji wa ujumbe wa kuruka mara nyingi",
    node_protocols: "Itifaki za Nodi",
    smart_switch: "BADILI SMART YA HYBRID",
    smart_desc: "Programu hutambua kiotomatiki Wi-Fi Direct (200m) au BT Classic (100m).",
    security_title: "Usalama wa Nje ya Mtandao",
    security_desc: "WeChatBi hutumia usanifu wa Zero-Trust. Vifaa havihifadhi maandishi wazi.",
    latency: "Muda wa Kusubiri (P2P)",
    max_range: "Masafa ya Juu (Hatua 1)",
    mesh_limit: "Kikomo cha Mesh",
    nodes: "Nodi",
    storage_title: "Hifadhi ya Room & AES",
    storage_desc: "Huhakikisha historia ya ujumbe imefungwa kwa njia ya siri.",
    loop_detection: "Utambuzi wa Kitanzi cha Relay",
    loop_desc: "MeshRouter hutumia ConcurrentHashMap.",
    device_version: "Toleo la Kifaa",
    lang_switch: "Badilisha Lugha"
  },
  rw: {
    title: "WeChatBi",
    subtitle: "MESH YO HANZE",
    description: "Uburyo bwo gutumanaho bwa P2P bwa Android",
    mesh_active: "BLE MESH IRAKORA",
    direct_ready: "DIRECT P2P YITEGUYE",
    nav_visualizer: "Kugaragaza Mesh",
    nav_structure: "Imiterere ya Android",
    nav_architecture: "Igishushanyo mbonera",
    btn_broadcast: "Gutangiza Ikwirakwiza",
    logs_title: "Amakuru y'umuyoboro",
    mesh_layer: "Urwego rw'umuyoboro wa Mesh",
    mesh_desc: "Kwerekana uko ubutumwa bugenda mu gihe nyacyo",
    node_protocols: "Ingingo z'ibanze",
    smart_switch: "Guhindura Hybrid Smart",
    smart_desc: "App imenya Wi-Fi Direct (200m) cyangwa BT Classic (100m).",
    security_title: "Umutekano wo hanze",
    security_desc: "WeChatBi ikoresha Zero-Trust mu mutekano.",
    latency: "Guteba (P2P)",
    max_range: "Intera nini (Saut 1)",
    mesh_limit: "Imbibi za Mesh",
    nodes: "Node",
    storage_title: "Ububiko bwa Room & AES",
    storage_desc: "Ubutumwa bubikwa neza kandi bufunguye.",
    loop_detection: "Auto-Relay Loop Detection",
    loop_desc: "MeshRouter ikoresha ConcurrentHashMap.",
    device_version: "Inyandiko y'igikoresho",
    lang_switch: "Hindura Ururimi"
  }
};

// --- Device Configs ---

const DEVICES = [
  { id: 'android', label: 'Android (Material 3)', icon: <Smartphone className="w-4 h-4" />, style: 'rounded-2xl border-indigo-500/50' },
  { id: 'apple', label: 'Apple (iOS Style)', icon: <Apple className="w-4 h-4" />, style: 'rounded-[1.5rem] border-white/40' },
  { id: 'samsung', label: 'Samsung (One UI)', icon: <MonitorSmartphone className="w-4 h-4" />, style: 'rounded-[2rem] border-blue-500/50' },
  { id: 'small', label: 'Small Phone', icon: <Smartphone className="w-3 h-3" />, style: 'rounded-lg border-gray-500/50 w-12 h-12' },
];

// --- Mock Data & Constants ---

const PROJECT_FILES = [
  { name: 'app/src/main/AndroidManifest.xml', icon: <Smartphone className="w-4 h-4" /> },
  { name: 'app/src/main/java/com/wechatbi/app/network/MeshRouter.kt', icon: <Zap className="w-4 h-4" /> },
  { name: 'app/src/main/java/com/wechatbi/app/network/BluetoothTransport.kt', icon: <Bluetooth className="w-4 h-4" /> },
  { name: 'app/src/main/java/com/wechatbi/app/network/WiFiDirectTransport.kt', icon: <Wifi className="w-4 h-4" /> },
  { name: 'app/src/main/java/com/wechatbi/app/data/EncryptionUtils.kt', icon: <ShieldCheck className="w-4 h-4" /> },
];

const INITIAL_NODES = [
  { id: '1', name: 'User A', x: 100, y: 150, type: 'source' },
  { id: '2', name: 'Relay 1', x: 250, y: 100, type: 'relay' },
  { id: '3', name: 'Relay 2', x: 250, y: 200, type: 'relay' },
  { id: '4', name: 'User B', x: 400, y: 150, type: 'destination' },
];

const INITIAL_CONNECTIONS = [
  { from: '1', to: '2', type: 'BT' },
  { from: '1', to: '3', type: 'WiFi' },
  { from: '2', to: '4', type: 'Mesh' },
  { from: '3', to: '4', type: 'Mesh' },
];

// --- Components ---

const Header = ({ t }: { t: any }) => (
  <header className="border-b border-white/10 bg-black/50 backdrop-blur-md p-4 sticky top-0 z-50 flex items-center justify-between">
    <div className="flex items-center gap-3">
      <div className="bg-indigo-600 p-2 rounded-lg">
        <MessageSquare className="w-6 h-6 text-white" />
      </div>
      <div>
        <h1 className="text-xl font-bold tracking-tight text-white">{t.title} <span className="text-indigo-400 font-mono text-xs border border-indigo-400/50 px-1 rounded ml-1">{t.subtitle}</span></h1>
        <p className="text-xs text-gray-400">{t.description}</p>
      </div>
    </div>
    <div className="flex gap-4 text-xs font-mono">
      <div className="flex items-center gap-1.5 px-3 py-1.5 bg-green-500/10 text-green-400 border border-green-500/20 rounded-full">
        <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
        {t.mesh_active}
      </div>
      <div className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-full">
        <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse" />
        {t.direct_ready}
      </div>
    </div>
  </header>
);

export default function App() {
  const [lang, setLang] = useState<'en' | 'zh' | 'fr' | 'rn' | 'sw' | 'rw'>('en');
  const [device, setDevice] = useState(DEVICES[0]);
  const t = TRANSLATIONS[lang];

  const [logs, setLogs] = useState<{ id: number; msg: string; type: 'info' | 'success' | 'warn' | 'system' }[]>([
    { id: 1, msg: "System initialization complete.", type: 'system' },
    { id: 2, msg: "Bluetooth stack warmed up (BT Core 5.3).", type: 'info' },
    { id: 3, msg: "Scanning for neighbors...", type: 'info' },
  ]);
  const [activeTab, setActiveTab] = useState<'visualizer' | 'code' | 'architecture'>('visualizer');
  const [simStep, setSimStep] = useState(0);
  const logEndRef = useRef<HTMLDivElement>(null);

  const addLog = (msg: string, type: 'info' | 'success' | 'warn' | 'system' = 'info') => {
    setLogs(prev => [...prev.slice(-19), { id: Date.now() + Math.random(), msg, type }]);
  };

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const runSimulation = () => {
    setSimStep(1);
    addLog(`${t.title} - Initiating broadcast...`, 'warn');
    setTimeout(() => {
      setSimStep(2);
      addLog("Message unique_id: " + Math.random().toString(36).substring(7), 'system');
      addLog("Forwarding via Bluetooth...", 'info');
    }, 1000);
    setTimeout(() => {
      setSimStep(3);
      addLog("Neighbor received. Relaying via Mesh...", 'success');
    }, 2000);
    setTimeout(() => {
      setSimStep(4);
      addLog("E2EE verification check: [SUCCESS]", 'system');
    }, 3000);
    setTimeout(() => setSimStep(0), 5000);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-gray-300 font-sans selection:bg-indigo-500/30">
      <Header t={t} />

      <main className="max-w-[1600px] mx-auto p-6 grid grid-cols-12 gap-6">
        
        {/* Sidebar: Navigation & Settings */}
        <aside className="col-span-3 space-y-6">
          <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-white/10 bg-white/5 flex items-center gap-2 font-medium text-white">
              <Layout className="w-4 h-4 text-indigo-400" />
              {lang === 'en' ? 'Navigation' : lang === 'zh' ? '导航' : 'Navigation'}
            </div>
            <nav className="p-2 space-y-1">
              {[
                { id: 'visualizer', label: t.nav_visualizer, icon: Share2 },
                { id: 'code', label: t.nav_structure, icon: HardDrive },
                { id: 'architecture', label: t.nav_architecture, icon: Cpu },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as any)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all group",
                    activeTab === item.id 
                      ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" 
                      : "hover:bg-white/5 text-gray-400 hover:text-white"
                  )}
                >
                  <item.icon className={cn("w-4 h-4", activeTab === item.id ? "text-white" : "text-gray-500 group-hover:text-indigo-400")} />
                  <span className="text-sm font-medium">{item.label}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-4">
             <div className="flex items-center gap-2 font-medium text-white mb-2">
                <Globe className="w-4 h-4 text-blue-400" />
                {t.lang_switch}
             </div>
             <div className="grid grid-cols-3 gap-2">
                {(['en', 'zh', 'fr', 'rn', 'sw', 'rw'] as const).map(l => (
                  <button
                    key={l}
                    onClick={() => setLang(l)}
                    className={cn(
                      "py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all border",
                      lang === l ? "bg-white text-black border-white" : "text-gray-500 border-white/10 hover:border-white/30"
                    )}
                  >
                    {l}
                  </button>
                ))}
             </div>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-4">
             <div className="flex items-center gap-2 font-medium text-white mb-2">
                <Settings className="w-4 h-4 text-orange-400" />
                {t.device_version}
             </div>
             <div className="space-y-1">
                {DEVICES.map(d => (
                   <button
                    key={d.id}
                    onClick={() => setDevice(d)}
                    className={cn(
                      "w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all",
                      device.id === d.id ? "bg-white/10 text-white" : "text-gray-500 hover:text-white hover:bg-white/5"
                    )}
                   >
                     {d.icon}
                     {d.label}
                   </button>
                ))}
             </div>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3">
             <div className="flex items-center gap-2 font-medium text-white mb-1">
                <User className="w-4 h-4 text-purple-400" />
                {lang === 'en' ? 'Admin Contact' : lang === 'zh' ? '管理员联系方式' : lang === 'fr' ? 'Contact Admin' : lang === 'sw' ? 'Msimamizi' : 'Admin'}
             </div>
             <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs">
                   <div className="w-6 h-6 rounded bg-purple-500/10 flex items-center justify-center border border-purple-500/20">
                      <User className="w-3 h-3 text-purple-400" />
                   </div>
                   <span className="text-white font-medium">Gilbert Ndayishimiye</span>
                </div>
                <a href="tel:+25768519434" className="flex items-center gap-2 text-[10px] text-gray-400 hover:text-white transition-colors">
                   <Phone className="w-3 h-3 text-indigo-400" />
                   +257 68 519 434
                </a>
                <a href="https://wa.me/25765702755" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-[10px] text-gray-400 hover:text-white transition-colors">
                   <MessageSquare className="w-3 h-3 text-green-500" />
                   WhatsApp: +257 65 702 755
                </a>
                <a href="mailto:gilbertgnbndayi@gmail.com" className="flex items-center gap-2 text-[10px] text-gray-400 hover:text-white transition-colors">
                   <Mail className="w-3 h-3 text-red-400" />
                   gilbertgnbndayi@gmail.com
                </a>
             </div>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden h-[300px] flex flex-col">
            <div className="p-4 border-b border-white/10 bg-white/5 flex items-center gap-2 font-medium text-white">
              <Terminal className="w-4 h-4 text-green-400" />
              {t.logs_title}
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2 font-mono text-[10px] leading-relaxed">
              {logs.map((log) => (
                <div key={log.id} className="flex gap-2">
                  <span className={cn(
                    "shrink-0",
                    log.type === 'system' && "text-blue-500",
                    log.type === 'success' && "text-green-500",
                    log.type === 'warn' && "text-yellow-500",
                    log.type === 'info' && "text-gray-500"
                  )}>
                    {log.type === 'system' ? 'SYST' : log.type === 'success' ? 'DONE' : log.type === 'warn' ? 'TRX' : 'INFO'}
                  </span>
                  <span className="text-gray-400">{log.msg}</span>
                </div>
              ))}
              <div ref={logEndRef} />
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <section className="col-span-9 space-y-6">
          
          <AnimatePresence mode="wait">
            {activeTab === 'visualizer' && (
              <motion.div 
                key="visualizer"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-12 gap-6"
              >
                {/* Mesh Diagram Card */}
                <div className="col-span-8 bg-white/5 border border-white/10 rounded-3xl p-8 relative overflow-hidden min-h-[500px]">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(79,70,229,0.1),transparent)]" />
                  <div className="relative flex flex-col h-full">
                    <div className="flex items-center justify-between mb-8">
                      <div>
                        <h2 className="text-lg font-semibold text-white">{t.mesh_layer}</h2>
                        <p className="text-sm text-gray-400 text-balance">{t.mesh_desc}</p>
                      </div>
                      <button 
                        onClick={runSimulation}
                        disabled={simStep !== 0}
                        className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-full font-medium text-sm flex items-center gap-2 transition-all shadow-lg shadow-indigo-600/30"
                      >
                        <Zap className={cn("w-4 h-4", simStep !== 0 && "animate-spin")} />
                        {t.btn_broadcast}
                      </button>
                    </div>

                    <div className="flex-1 relative flex items-center justify-center">
                      {/* Connection Lines */}
                      <svg className="absolute inset-0 w-full h-full pointer-events-none">
                        {INITIAL_CONNECTIONS.map((conn, i) => {
                          const fromNode = INITIAL_NODES.find(n => n.id === conn.from)!;
                          const toNode = INITIAL_NODES.find(n => n.id === conn.to)!;
                          const isActive = simStep > 0 && (
                            (simStep === 2 && fromNode.id === '1') || 
                            (simStep === 3 && (fromNode.id === '2' || fromNode.id === '3'))
                          );
                          return (
                            <g key={i}>
                              <path
                                d={`M ${fromNode.x + 100} ${fromNode.y} L ${toNode.x + 100} ${toNode.y}`}
                                stroke={isActive ? "#6366f1" : "rgba(255,255,255,0.05)"}
                                strokeWidth={isActive ? 3 : 1}
                                strokeDasharray={conn.type === 'WiFi' ? "5,5" : ""}
                                className="transition-all duration-500"
                              />
                                {isActive && (
                                  <motion.circle
                                    r="4"
                                    fill="#818cf8"
                                    initial={{ offsetDistance: "0%" }}
                                    animate={{ offsetPath: `path('M ${fromNode.x+100} ${fromNode.y} L ${toNode.x+100} ${toNode.y}')` }}
                                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                  />
                                )}
                            </g>
                          );
                        })}
                      </svg>

                      {/* Nodes */}
                      {INITIAL_NODES.map((node) => (
                        <motion.div
                          key={node.id}
                          className="absolute flex flex-col items-center gap-2"
                          style={{ left: node.x + 60, top: node.y - 30 }}
                        >
                          <div className={cn(
                            "flex items-center justify-center border-2 transition-all duration-500",
                            device.style,
                            node.type === 'source' ? "bg-indigo-600/20 border-indigo-500" :
                            node.type === 'destination' ? "bg-green-600/20 border-green-500" :
                            "bg-white/10 border-white/20",
                            (simStep === 2 && node.type === 'source') || (simStep === 3 && node.type === 'relay') || (simStep === 4 && node.type === 'destination') ? "scale-110 shadow-[0_0_20px_rgba(79,70,229,0.4)]" : "",
                            device.id !== 'small' ? 'w-16 h-16' : ''
                          )}>
                            {device.id === 'apple' ? <Apple className="w-8 h-8 text-white/80" /> : <Smartphone className="w-8 h-8 text-white" />}
                          </div>
                          <span className="text-[10px] uppercase tracking-widest font-bold text-gray-400">{node.name}</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Info Cards Side */}
                <div className="col-span-4 space-y-6">
                  <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
                    <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                       <Wifi className="w-4 h-4 text-indigo-400" />
                       {t.node_protocols}
                    </h3>
                    <div className="space-y-4">
                       <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-1">
                          <p className="text-xs font-bold text-indigo-400 uppercase tracking-tight">{t.smart_switch}</p>
                          <p className="text-xs text-gray-400">{t.smart_desc}</p>
                       </div>
                       <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-1">
                          <p className="text-xs font-bold text-green-400 uppercase tracking-tight">E2EE - AES 256/GCM</p>
                          <p className="text-xs text-gray-400">All local data and over-the-air packets are encrypted via Android Keystore system.</p>
                       </div>
                    </div>
                  </div>

                  <div className="bg-indigo-600 rounded-3xl p-6 text-white overflow-hidden relative group">
                    <div className="absolute -right-8 -bottom-8 opacity-20 transform group-hover:scale-110 transition-transform">
                      <Lock className="w-32 h-32" />
                    </div>
                    <div className="relative">
                      <h3 className="font-bold text-lg mb-2">{t.security_title}</h3>
                      <p className="text-sm opacity-90 leading-relaxed mb-4">
                        {t.security_desc}
                      </p>
                      <button className="bg-white text-indigo-600 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                        {lang === 'en' ? 'View Details' : lang === 'zh' ? '查看详情' : 'Détails'}
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'code' && (
              <motion.div 
                key="code"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden"
              >
                <div className="p-6 border-b border-white/10 bg-white/5 flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-white">{t.nav_structure}</h2>
                    <p className="text-sm text-gray-400">Navigate the Kotlin codebase and Manifest requirements</p>
                  </div>
                  <div className="flex gap-2">
                    <div className="px-3 py-1 bg-indigo-500/20 rounded border border-indigo-500/30 text-indigo-400 text-xs font-mono">MVVM</div>
                    <div className="px-3 py-1 bg-green-500/20 rounded border border-green-500/30 text-green-400 text-xs font-mono">CLEAN_ARCH</div>
                  </div>
                </div>
                <div className="grid grid-cols-12 min-h-[500px]">
                  <div className="col-span-4 border-r border-white/10 p-4 font-mono text-sm leading-6">
                    {PROJECT_FILES.map((file, i) => (
                      <div key={i} className="flex items-center gap-2 py-2 px-3 rounded-lg hover:bg-white/5 cursor-pointer text-gray-400 hover:text-white group">
                         {file.icon}
                         <span className="truncate">{file.name}</span>
                         <CheckCircle2 className="w-3 h-3 text-green-500 ml-auto opacity-0 group-hover:opacity-100" />
                      </div>
                    ))}
                  </div>
                  <div className="col-span-8 p-8 bg-black/50">
                    <div className="space-y-8">
                       <section>
                         <h3 className="text-white font-medium mb-4 flex items-center gap-2">
                           <Info className="w-4 h-4 text-indigo-400" />
                           Implementation Highlights
                         </h3>
                         <ul className="space-y-4">
                           <li className="flex gap-4">
                              <div className="w-10 h-10 shrink-0 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                                <Database className="w-5 h-5 text-indigo-400" />
                              </div>
                              <div>
                                <p className="text-white font-medium">{t.storage_title}</p>
                                <p className="text-sm text-gray-400">{t.storage_desc}</p>
                              </div>
                           </li>
                           <li className="flex gap-4">
                              <div className="w-10 h-10 shrink-0 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center">
                                <Share2 className="w-5 h-5 text-orange-400" />
                              </div>
                              <div>
                                <p className="text-white font-medium">{t.loop_detection}</p>
                                <p className="text-sm text-gray-400">{t.loop_desc}</p>
                              </div>
                           </li>
                         </ul>
                       </section>
                       
                       <div className="p-6 rounded-2xl bg-indigo-600/10 border border-indigo-600/30">
                         <h4 className="text-indigo-400 font-bold text-xs uppercase mb-2">Build Requirements</h4>
                         <p className="text-sm text-gray-300 leading-relaxed font-mono">
                           $ gradlew clean assembleDebug<br/>
                           $ // Min SDK: 26 (Android 8.0)<br/>
                           $ // Bluetooth Admin & Nearby Search permissions required.
                         </p>
                       </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Quick Stats / Environment */}
          <div className="grid grid-cols-3 gap-6">
             <div className="bg-white/5 border border-white/10 p-6 rounded-3xl">
                <div className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-1">{t.latency}</div>
                <div className="text-2xl font-bold text-white flex items-end gap-1">
                  ~12-40 <span className="text-sm font-normal text-gray-500 mb-0.5">ms</span>
                </div>
                <div className="mt-2 text-xs text-green-500 flex items-center gap-1">
                   <Zap className="w-3 h-3" />
                   Optimized for 2026 Mobile Hardware
                </div>
             </div>
             <div className="bg-white/5 border border-white/10 p-6 rounded-3xl">
                <div className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-1">{t.max_range}</div>
                <div className="text-2xl font-bold text-white flex items-end gap-1">
                  200 <span className="text-sm font-normal text-gray-500 mb-0.5">m</span>
                </div>
                <div className="mt-2 text-xs text-blue-500 flex items-center gap-1">
                   <Wifi className="w-3 h-3" />
                   Wi-Fi Direct Active
                </div>
             </div>
             <div className="bg-white/5 border border-white/10 p-6 rounded-3xl">
                <div className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-1">{t.mesh_limit}</div>
                <div className="text-2xl font-bold text-white flex items-end gap-1">
                  500+ <span className="text-sm font-normal text-gray-500 mb-0.5">{t.nodes}</span>
                </div>
                <div className="mt-2 text-xs text-indigo-500 flex items-center gap-1">
                   <Share2 className="w-3 h-3" />
                   Scalable Infrastructure
                </div>
             </div>
          </div>

        </section>
      </main>

      {/* Mock Chat Button */}
      <div className="fixed bottom-8 right-8">
        <button className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-2xl shadow-indigo-600/40 hover:scale-105 transition-transform group">
          <MessageSquare className="w-8 h-8 group-hover:rotate-12 transition-transform" />
        </button>
      </div>
    </div>
  );
}
