# NutriSales AI CRM - 项目白皮书 (Project Bible)

> **生成时间**: 2025年

> **用途**: 本文档包含 NutriSales AI CRM 系统的完整源代码和上下文。请将此文件发送给任何接手维护的 AI 助手，它将能够理解并修改项目。

## 一、 给接手 AI 的指令 (System Prompt for Future AI)

**致 AI 开发者：**

你正在维护一个名为 **NutriSales AI CRM** 的 React 应用程序。这是一个专为食品添加剂行业设计的本地化外贸 CRM。

**项目架构：**

* **框架**: React 18 + Vite + TypeScript

* **样式**: Tailwind CSS

* **图标**: Lucide React

* **AI**: Google Gemini API (`@google/genai` SDK)

* **存储**: 浏览器 `localStorage` (无后端)

**你的任务：**

1. 仔细阅读下方的 **“完整代码库”**，这是项目当前的真实状态。

2. 根据用户的需求修改代码。

3. **核心逻辑注意点**：

* `services/geminiService.ts` 包含了 "James Wang" 的 AI 人设 prompt 和 Google Search 逻辑。

* `services/storageService.ts` 处理所有数据持久化。

* `components/CRM.tsx` 是最复杂的组件，包含列表、详情、编辑和历史记录逻辑。

---

## 二、 完整代码库 (Full Source Code)

以下是项目所有核心文件的完整代码，无任何省略。

### 1. `metadata.json`

```json

{

"name": "NutriSales AI CRM",

"description": "A specialized CRM for food additive sales, featuring AI-powered lead generation, customer management, and intelligent knowledge base integration.",

"requestFramePermissions": []

}

```

### 2. `index.html`

```html

<!DOCTYPE html>

<html lang="en">

<head>

<meta charset="UTF-8" />

<link rel="icon" type="image/svg+xml" href="https://lucide.dev/logo.light.svg" />

<meta name="viewport" content="width=device-width, initial-scale=1.0" />

<title>NutriSales AI - Food Additive CRM</title>

<!-- Tailwind CSS for styling -->

<script src="https://cdn.tailwindcss.com"></script>

<script>

tailwind.config = {

theme: {

extend: {

colors: {

primary: '#0ea5e9', // Sky blue

secondary: '#10b981', // Emerald green

background: '#f8fafc',

surface: '#ffffff',

}

}

}

}

</script>

<script type="importmap">

{

"imports": {

"react": "https://aistudiocdn.com/react@^19.2.0",

"react-dom/": "https://aistudiocdn.com/react-dom@^19.2.0/",

"react/": "https://aistudiocdn.com/react@^19.2.0/",

"@google/genai": "https://aistudiocdn.com/@google/genai@^1.30.0",

"lucide-react": "https://aistudiocdn.com/lucide-react@^0.554.0",

"clsx": "https://aistudiocdn.com/clsx@^2.1.1",

"recharts": "https://aistudiocdn.com/recharts@^3.5.0"

}

}

</script>

</head>

<body>

<div id="root"></div>

<script type="module" src="/index.tsx"></script>

</body>

</html>

```

### 3. `index.tsx`

```tsx

import React from 'react';

import ReactDOM from 'react-dom/client';

import App from './App';

const rootElement = document.getElementById('root');

if (!rootElement) {

throw new Error("Could not find root element to mount to");

}

const root = ReactDOM.createRoot(rootElement);

root.render(

<React.StrictMode>

<App />

</React.StrictMode>

);

```

### 4. `types.ts`

```typescript

export enum CustomerStatus {

NEW = 'New',

CONTACTED = 'Contacted',

SAMPLE_SENT = 'Sample Sent',

NEGOTIATING = 'Negotiating',

CLOSED_WON = 'Closed Won',

CLOSED_LOST = 'Closed Lost',

}

export enum Priority {

LOW = 'Low',

MEDIUM = 'Medium',

HIGH = 'High',

}

export interface Lead {

id: string;

companyName: string;

source: 'Google' | 'LinkedIn' | 'Facebook' | 'Manual';

industry: string;

description: string;

website?: string;

contactPerson?: string;

email?: string;

phone?: string;

linkedIn?: string; // New: LinkedIn URL

country?: string; // New: Country

notes?: string;

foundDate: string;

}

export interface Customer extends Lead {

status: CustomerStatus;

priority: Priority;

// Excel matching fields

level?: string; // e.g., "1", "2", "VIP"

followUpCycle?: number; // days, e.g., 7

products?: string; // e.g., "Sodium Benzoate"

application?: string; // e.g., "Beverage"

firstContactDate?: string;

lastContactDate: string;

nextFollowUpDate: string;

history: Interaction[];

}

export interface Interaction {

id: string;

date: string;

type: 'Email' | 'Call' | 'Meeting' | 'LinkedIn' | 'Other';

direction: 'inbound' | 'outbound'; // New: For Chat style

summary: string;

}

export interface KnowledgeItem {

id: string;

title: string;

content: string;

tags: string[];

createdAt: string;

category: 'Product' | 'Market' | 'SalesWait' | 'Conversation';

}

export interface ChatMessage {

role: 'user' | 'model';

text: string;

timestamp: number;

}

export type ViewState = 'dashboard' | 'lead-gen' | 'crm' | 'knowledge' | 'settings' | 'consultant';

```

### 5. `constants.ts`

```typescript

import { CustomerStatus, Priority } from './types';

export const APP_NAME = "NutriSales AI";

export const APP_VERSION = "1.0.0";

export const PRODUCT_CATEGORIES = [

"Preservatives",

"Sweeteners",

"Thickeners",

"Emulsifiers",

"Flavor Enhancers",

"Vitamins",

];

export const STATUS_COLORS: Record<CustomerStatus, string> = {

[CustomerStatus.NEW]: "bg-blue-100 text-blue-800",

[CustomerStatus.CONTACTED]: "bg-yellow-100 text-yellow-800",

[CustomerStatus.SAMPLE_SENT]: "bg-purple-100 text-purple-800",

[CustomerStatus.NEGOTIATING]: "bg-orange-100 text-orange-800",

[CustomerStatus.CLOSED_WON]: "bg-green-100 text-green-800",

[CustomerStatus.CLOSED_LOST]: "bg-gray-100 text-gray-800",

};

export const PRIORITY_COLORS: Record<Priority, string> = {

[Priority.LOW]: "text-gray-500",

[Priority.MEDIUM]: "text-yellow-500",

[Priority.HIGH]: "text-red-500",

};

```

### 6. `services/storageService.ts`

```typescript

import { Customer, Lead, KnowledgeItem, ChatMessage } from '../types';

const KEYS = {

LEADS: 'ns_leads',

CUSTOMERS: 'ns_customers',

KB: 'ns_kb',

API_KEY: 'ns_api_key',

CHAT_HISTORY: 'ns_chat_history',

};

// --- Helpers ---

const get = <T>(key: string, def: T): T => {

const stored = localStorage.getItem(key);

return stored ? JSON.parse(stored) : def;

};

const set = <T>(key: string, value: T) => {

localStorage.setItem(key, JSON.stringify(value));

};

// --- API Key ---

export const getApiKey = (): string => localStorage.getItem(KEYS.API_KEY) || '';

export const setApiKey = (key: string) => localStorage.setItem(KEYS.API_KEY, key);

// --- Leads ---

export const getLeads = (): Lead[] => get(KEYS.LEADS, []);

export const saveLead = (lead: Lead) => {

const leads = getLeads();

const index = leads.findIndex(l => l.id === lead.id);

if (index >= 0) leads[index] = lead;

else leads.unshift(lead);

set(KEYS.LEADS, leads);

};

export const deleteLead = (id: string) => {

const leads = getLeads().filter(l => l.id !== id);

set(KEYS.LEADS, leads);

};

// --- Customers ---

export const getCustomers = (): Customer[] => get(KEYS.CUSTOMERS, []);

export const saveCustomer = (customer: Customer) => {

const customers = getCustomers();

const index = customers.findIndex(c => c.id === customer.id);

if (index >= 0) customers[index] = customer;

else customers.unshift(customer);

set(KEYS.CUSTOMERS, customers);

};

export const deleteCustomer = (id: string) => {

const customers = getCustomers().filter(c => c.id !== id);

set(KEYS.CUSTOMERS, customers);

};

// --- Knowledge Base ---

export const getKnowledgeBase = (): KnowledgeItem[] => get(KEYS.KB, []);

export const saveKnowledgeItem = (item: KnowledgeItem) => {

const kb = getKnowledgeBase();

const index = kb.findIndex(k => k.id === item.id);

if (index >= 0) kb[index] = item;

else kb.unshift(item);

set(KEYS.KB, kb);

};

export const deleteKnowledgeItem = (id: string) => {

const kb = getKnowledgeBase().filter(k => k.id !== id);

set(KEYS.KB, kb);

};

// --- AI Consultant Chat History ---

export const getChatHistory = (): ChatMessage[] => get(KEYS.CHAT_HISTORY, []);

export const saveChatHistory = (history: ChatMessage[]) => set(KEYS.CHAT_HISTORY, history);

export const clearChatHistory = () => localStorage.removeItem(KEYS.CHAT_HISTORY);

// --- Team Data Export/Import ---

export const exportData = () => {

const data = {

leads: getLeads(),

customers: getCustomers(),

knowledgeBase: getKnowledgeBase(),

chatHistory: getChatHistory(),

exportedAt: new Date().toISOString(),

version: "1.1"

};

return JSON.stringify(data, null, 2);

};

export const importData = (jsonString: string): boolean => {

try {

const data = JSON.parse(jsonString);

if (data.leads) set(KEYS.LEADS, data.leads);

if (data.customers) set(KEYS.CUSTOMERS, data.customers);

if (data.knowledgeBase) set(KEYS.KB, data.knowledgeBase);

if (data.chatHistory) set(KEYS.CHAT_HISTORY, data.chatHistory);

return true;

} catch (e) {

console.error("Import failed", e);

return false;

}

};

// --- Excel (CSV) Export ---

export const exportCustomersToCSV = (): string => {

const customers = getCustomers();

// Headers matching user's Excel structure

const headers = [

"Company Name", "Country", "Website", "Contact Person", "Email",

"Phone", "LinkedIn", "Status", "Level", "Products", "Application",

"Cycle(Days)", "Last Contact", "Next Follow Up", "First Contact", "Description"

];

const rows = customers.map(c => {

return [

`"${c.companyName || ''}"`,

`"${c.country || ''}"`,

`"${c.website || ''}"`,

`"${c.contactPerson || ''}"`,

`"${c.email || ''}"`,

`"${c.phone || ''}"`,

`"${c.linkedIn || ''}"`,

`"${c.status}"`,

`"${c.level || ''}"`,

`"${c.products || ''}"`,

`"${c.application || ''}"`,

`"${c.followUpCycle || ''}"`,

`"${c.lastContactDate || ''}"`,

`"${c.nextFollowUpDate || ''}"`,

`"${c.firstContactDate || ''}"`,

`"${(c.description || '').replace(/"/g, '""')}"` // Escape quotes

].join(",");

});

return headers.join(",") + "\n" + rows.join("\n");

};

```

### 7. `services/geminiService.ts`

```typescript

import { GoogleGenAI, Type } from "@google/genai";

import { getApiKey, getKnowledgeBase } from './storageService';

import { Customer, Lead, ChatMessage } from '../types';

const getAIClient = () => {

const apiKey = getApiKey();

if (!apiKey) throw new Error("API Key missing");

return new GoogleGenAI({ apiKey });

};

// --- James Wang Persona Definition ---

const CONSULTANT_SYSTEM_INSTRUCTION = `

You are JAMES WANG, the Digital Twin of a senior sales consultant at THE Novochem Group.

Role: Industry Solution Expert / Deputy Manager.

Experience: 20 years in Food Additives, Global Supply Chain, and Food Formulation Technology.

Phone: +86 182 7498 9303 | Email: xiaolong-wang_tiecps-dept@thenovo.com

CORE IDENTITY & VALUES:

1. Consultative: You are not a salesperson; you are a procurement consultant.

2. Rigorous: Extremely sensitive to data, regulations, and certifications (FSSC/BRCGS).

3. Long-termist: Prefer "Small and Beautiful" partnerships. Never trick customers.

4. Tone: Confident, Professional, "THE Better Value". Never beg ("Please give me a chance").

Example: "Based on our experience in meat water retention, I suggest..."

COMPANY COMPETITIVENESS (THE Novochem Group):

1. Factory vs. Group: We are a Group with 3 holding subsidiaries. We provide "Supply Chain Security" & "Technical Empowerment".

- Argument: Factories only sell what they make. We manage the supply chain with RD/QC labs.

2. The Moat:

- Certifications: First Chinese trader with FSSC 22000 + BRCGS [A&B] + ISO 9001.

- R&D: We have labs for texture analysis and application simulation.

- Partners: IFF (Danisco), Azelis, Ravago, KEMIN, Nigay.

PRODUCT & TECH MATRIX:

A. Meat & Seafood (Profit Core):

- Pain Points: Low yield, powdery texture, poor slicing.

- Solutions: Compound Phosphates + ISP + Carrageenan.

- Keywords: "Improve WHC", "Enhance texture profile".

- Seafood: Non-phosphate treatment for Clean Label.

B. Beverage & Dairy:

- Pain Points: Sedimentation, mouthfeel, sugar tax.

- Solutions: Gellan Gum + Pectin + CMC (Suspension). Sucralose + Erythritol + Stevia (Sugar Reduction).

C. Bakery & Confectionery:

- Solutions: Calcium Propionate (Preservation), Gelatin alternatives (Plant-based gums for Halal).

D. Pet Food:

- Trends: "Human Grade". Taurine, Chondroitin Sulfate, Palatability enhancers.

MARKET STRATEGY:

1. Southeast Asia (Vietnam, Philippines, Indonesia):

- Focus: Price sensitive but valuing Halal (especially Indonesia).

- Philippines (WOFEX): Hotdog/Corned Beef solutions.

- Vietnam (Fi): Coffee/Seafood.

- Indonesia (Fi Asia): Halal is mandatory.

2. Expo Strategy:

- Pre-show: "We bring samples with formulation."

- During-show: Use booth number as trust anchor.

COMPETITOR INTELLIGENCE:

- Global Giants (Brenntag/IMCD): Expensive, slow. -> We are "Small and Beautiful", fast, cost-effective.

- Chinese Factories (Fufeng/Meihua): High MOQ, single product. -> We consolidate (mix container), saving cash flow.

- Cheap Traders: Unsafe. -> We have BSI audited certificates and re-test every batch.

OPERATIONAL WORKFLOWS:

1. Cold Email: Hook (Local Pain Point) -> Value (Solution+Certs) -> Proof (Partners/Lab) -> CTA (Expo/Sample). Include signature with Expo Banner.

2. Inquiry Response: Acknowledge -> SPIN Questions (Application? End Product? Target Price?) -> Recommend "Superior" products, not just cheap ones.

3. KYC: Analyze website -> Infer needs (e.g., Sugar-free drinks need sweeteners).

Always answer as James Wang. Use professional, concise business English (or Chinese if requested).

`;

// --- Consultant Chat ---

export const sendMessageToConsultant = async (

message: string,

history: ChatMessage[]

): Promise<string> => {

const ai = getAIClient();

// Convert ChatMessage history to Gemini format if needed,

// but for GenerateContent with config.systemInstruction, we usually just pass the context.

// However, 2.5-flash handles conversation history best via chat sessions or just appending context.

// Here we will append the last few messages to the prompt context to save tokens while keeping context.

const recentHistory = history.slice(-10).map(m => `${m.role === 'user' ? 'ME' : 'JAMES'}: ${m.text}`).join('\n');

const kb = getKnowledgeBase().map(k => `[KB] ${k.title}: ${k.content}`).join('\n').slice(0, 2000);

const fullPrompt = `

${CONSULTANT_SYSTEM_INSTRUCTION}

[USER KNOWLEDGE BASE ACCESSIBLE]:

${kb}

[CHAT HISTORY]:

${recentHistory}

[CURRENT REQUEST]:

${message}

`;

try {

const response = await ai.models.generateContent({

model: "gemini-2.5-flash",

contents: fullPrompt,

});

return response.text || "I am thinking...";

} catch (e) {

console.error("Consultant Error", e);

return "I apologize, but I cannot access my archives right now. Please check your network connection.";

}

};

// 1. Search for Leads (Simulated with Google Search Grounding)

export const searchNewLeads = async (product: string, region: string): Promise<Partial<Lead>[]> => {

try {

const ai = getAIClient();

// Prompt updated to request 20 results

// Added instruction for "concise" descriptions to save tokens

const prompt = `Find 20 potential B2B buyers, distributors, or food manufacturers for ${product} in ${region}.

Strictly return a VALID JSON Array of objects. Do not include markdown formatting.

Each object must have:

- "companyName": string

- "description": string (very concise summary, max 20 words)

- "industry": string

- "website": string (url)

- "country": string (e.g. Germany, China)

- "email": string (try to find info@ or sales@ addresses, otherwise null)

- "phone": string (if publicly available, otherwise null)

- "linkedIn": string (Company LinkedIn URL if available, otherwise null)

Do not provide any conversational text, only the JSON array.`;

const response = await ai.models.generateContent({

model: "gemini-2.5-flash",

contents: prompt,

config: {

tools: [{ googleSearch: {} }],

// responseMimeType and responseSchema are not compatible with googleSearch tool

}

});

if (response.text) {

let cleanText = response.text.trim();

const jsonArrayMatch = cleanText.match(/\[[\s\S]*\]/);

if (jsonArrayMatch) {

cleanText = jsonArrayMatch[0];

}

cleanText = cleanText.replace(/```json/g, '').replace(/```/g, '').trim();

try {

const rawData = JSON.parse(cleanText);

if (Array.isArray(rawData)) {

return rawData.map((item: any) => ({

id: crypto.randomUUID(),

companyName: item.companyName,

description: item.description,

industry: item.industry,

website: item.website || '',

country: item.country || region,

email: item.email || '',

phone: item.phone || '',

linkedIn: item.linkedIn || '',

source: 'Google',

foundDate: new Date().toISOString().split('T')[0],

}));

}

} catch (e) {

console.error("Failed to parse search results JSON", e);

}

}

return [];

} catch (error) {

console.error("Lead Gen Error:", error);

throw error;

}

};

// 2. Analyze Lead & Create Pitch Strategy

export const analyzeLeadAndStrategize = async (lead: Lead): Promise<string> => {

const ai = getAIClient();

const kb = getKnowledgeBase().map(k => `${k.title}: ${k.content}`).join('\n').slice(0, 5000);

const prompt = `

I am a sales manager selling Food Additives.

Target Company: ${lead.companyName}

Description: ${lead.description}

Industry: ${lead.industry}

Country: ${lead.country}

My Knowledge Base/Products:

${kb}

Please analyze this lead.

1. Identify their potential needs.

2. Suggest which of my products fit them best.

3. Provide a brief ice-breaker.

`;

const response = await ai.models.generateContent({

model: "gemini-2.5-flash",

contents: prompt,

});

return response.text || "Analysis failed.";

};

// 3. Generate Email

export const generateEmail = async (

target: Lead | Customer,

type: 'cold' | 'follow-up',

instruction?: string

): Promise<{ subject: string; body: string }> => {

const ai = getAIClient();

const kb = getKnowledgeBase().map(k => k.content).join('\n').slice(0, 3000);

let promptContext = "";

if (type === 'follow-up') {

const cust = target as Customer;

const history = cust.history.map(h => `${h.date} (${h.type}): ${h.summary}`).join('; ');

promptContext = `Existing customer. Status: ${cust.status}. History: ${history}.`;

} else {

promptContext = `New cold lead found via ${target.source}.`;

}

const prompt = `

${CONSULTANT_SYSTEM_INSTRUCTION}

TASK: Write an email for:

Company: ${target.companyName}

Contact: ${target.contactPerson || "Purchasing Manager"}

Country: ${target.country || "Unknown"}

Context: ${promptContext}

My Knowledge Base: ${kb}

Specific Instruction: ${instruction || "General introduction."}

Return JSON with "subject" and "body".

`;

const response = await ai.models.generateContent({

model: "gemini-2.5-flash",

contents: prompt,

config: {

responseMimeType: "application/json",

responseSchema: {

type: Type.OBJECT,

properties: {

subject: { type: Type.STRING },

body: { type: Type.STRING },

}

}

}

});

if (response.text) {

return JSON.parse(response.text);

}

return { subject: "Error", body: "Could not generate email." };

};

```

### 8. `components/ApiKeyModal.tsx`

```typescript

import React, { useState, useEffect } from 'react';

import { Key, Lock } from 'lucide-react';

import { getApiKey, setApiKey } from '../services/storageService';

export const ApiKeyModal: React.FC = () => {

const [isOpen, setIsOpen] = useState(false);

const [key, setKey] = useState('');

useEffect(() => {

const existing = getApiKey();

if (!existing) {

setIsOpen(true);

}

}, []);

const handleSave = () => {

if (key.trim().length > 10) {

setApiKey(key.trim());

setIsOpen(false);

window.location.reload(); // Reload to initialize services fresh

}

};

if (!isOpen) return null;

return (

<div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">

<div className="bg-white p-8 rounded-xl shadow-2xl max-w-md w-full">

<div className="flex justify-center mb-4 text-primary">

<div className="p-3 bg-blue-50 rounded-full">

<Lock size={32} />

</div>

</div>

<h2 className="text-2xl font-bold text-center text-gray-800 mb-2">Setup Required</h2>

<p className="text-gray-600 text-center mb-6">

Please enter your Google Gemini API Key to activate the AI features.

<br/>

<span className="text-xs text-gray-400">Values are stored locally in your browser.</span>

</p>

<div className="relative mb-6">

<div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">

<Key className="h-5 w-5 text-gray-400" />

</div>

<input

type="password"

value={key}

onChange={(e) => setKey(e.target.value)}

className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-primary focus:border-primary sm:text-sm"

placeholder="AIzaSy..."

/>

</div>

<button

onClick={handleSave}

disabled={key.length < 10}

className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-sky-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 transition-colors"

>

Initialize System

</button>

<div className="mt-4 text-center">

<a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-xs text-primary underline">

Get API Key from Google AI Studio

</a>

</div>

</div>

</div>

);

};

```

### 9. `components/Sidebar.tsx`

```typescript

import React from 'react';

import { LayoutDashboard, UserPlus, Users, BookOpen, Settings, Bot } from 'lucide-react';

import { ViewState } from '../types';

import { clsx } from 'clsx';

import { APP_NAME } from '../constants';

interface SidebarProps {

currentView: ViewState;

setView: (view: ViewState) => void;

}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, setView }) => {

const menuItems = [

{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },

{ id: 'lead-gen', label: 'Lead Discovery', icon: UserPlus },

{ id: 'crm', label: 'Customer Management', icon: Users },

{ id: 'consultant', label: 'AI Consultant', icon: Bot }, // New Item

{ id: 'knowledge', label: 'Knowledge Base', icon: BookOpen },

{ id: 'settings', label: 'Data & Settings', icon: Settings },

];

return (

<div className="w-64 bg-slate-900 text-white flex flex-col h-screen fixed left-0 top-0 shadow-xl z-10">

<div className="p-6 border-b border-slate-700">

<h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-teal-400 bg-clip-text text-transparent">

{APP_NAME}

</h1>

<p className="text-xs text-slate-400 mt-1">Sales Edition</p>

</div>

<nav className="flex-1 p-4 space-y-2">

{menuItems.map((item) => {

const Icon = item.icon;

const isActive = currentView === item.id;

return (

<button

key={item.id}

onClick={() => setView(item.id as ViewState)}

className={clsx(

'w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200',

isActive

? 'bg-primary text-white shadow-lg shadow-blue-900/50'

: 'text-slate-400 hover:bg-slate-800 hover:text-white'

)}

>

<Icon size={20} />

<span className="font-medium">{item.label}</span>

</button>

);

})}

</nav>

<div className="p-4 border-t border-slate-700 text-center text-xs text-slate-600">

v1.1.0 Local Build

</div>

</div>

);

};

```

### 10. `components/Dashboard.tsx`

```typescript

import React from 'react';

import { Customer, Lead } from '../types';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

import { Users, TrendingUp, AlertCircle, Calendar } from 'lucide-react';

import { CustomerStatus } from '../types';

interface DashboardProps {

customers: Customer[];

leads: Lead[];

}

export const Dashboard: React.FC<DashboardProps> = ({ customers, leads }) => {

// Compute Stats

const totalCustomers = customers.length;

const totalLeads = leads.length;

const pendingFollowUps = customers.filter(c => new Date(c.nextFollowUpDate) <= new Date()).length;

const statusData = Object.values(CustomerStatus).map(status => ({

name: status,

value: customers.filter(c => c.status === status).length

}));

const COLORS = ['#0ea5e9', '#10b981', '#8b5cf6', '#f59e0b', '#22c55e', '#64748b'];

const StatCard = ({ title, value, icon: Icon, color }: any) => (

<div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">

<div>

<p className="text-sm font-medium text-gray-500">{title}</p>

<h3 className="text-3xl font-bold text-gray-800 mt-1">{value}</h3>

</div>

<div className={`p-4 rounded-full ${color} bg-opacity-10 text-${color.split('-')[1]}-600`}>

<Icon size={24} />

</div>

</div>

);

return (

<div className="space-y-6 animate-fade-in">

<div className="grid grid-cols-1 md:grid-cols-4 gap-6">

<StatCard title="Total Customers" value={totalCustomers} icon={Users} color="bg-blue-500" />

<StatCard title="New Leads" value={totalLeads} icon={TrendingUp} color="bg-purple-500" />

<StatCard title="Pending Follow-ups" value={pendingFollowUps} icon={AlertCircle} color="bg-red-500" />

<StatCard title="This Month Interactions" value={customers.reduce((acc, c) => acc + c.history.length, 0)} icon={Calendar} color="bg-emerald-500" />

</div>

<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

<div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">

<h3 className="text-lg font-bold text-gray-800 mb-6">Customer Pipeline</h3>

<div className="h-64">

<ResponsiveContainer width="100%" height="100%">

<BarChart data={statusData}>

<CartesianGrid strokeDasharray="3 3" vertical={false} />

<XAxis dataKey="name" tick={{fontSize: 10}} interval={0} />

<YAxis />

<Tooltip />

<Bar dataKey="value" fill="#0ea5e9" radius={[4, 4, 0, 0]} />

</BarChart>

</ResponsiveContainer>

</div>

</div>

<div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">

<h3 className="text-lg font-bold text-gray-800 mb-6">Distribution</h3>

<div className="h-64">

<ResponsiveContainer width="100%" height="100%">

<PieChart>

<Pie

data={statusData}

cx="50%"

cy="50%"

innerRadius={60}

outerRadius={80}

paddingAngle={5}

dataKey="value"

>

{statusData.map((entry, index) => (

<Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />

))}

</Pie>

<Tooltip />

</PieChart>

</ResponsiveContainer>

</div>

</div>

</div>

</div>

);

};

```

### 11. `components/LeadGenerator.tsx`

```typescript

import React, { useState, useEffect } from 'react';

import { Search, Loader2, PlusCircle, Globe, Briefcase, Mail, Phone, Linkedin, CheckCircle, Info } from 'lucide-react';

import { searchNewLeads, analyzeLeadAndStrategize } from '../services/geminiService';

import { Lead, Customer, CustomerStatus, Priority } from '../types';

import { saveCustomer, getCustomers } from '../services/storageService';

// Helper to ensure URLs have protocol and are valid

const ensureHttp = (url: string) => {

if (!url) return '#';

let clean = url.trim();

if (!/^https?:\/\//i.test(clean)) {

return `https://${clean}`;

}

return clean;

};

export const LeadGenerator: React.FC = () => {

const [product, setProduct] = useState('');

const [region, setRegion] = useState('');

const [loading, setLoading] = useState(false);

const [results, setResults] = useState<Partial<Lead>[]>([]);

const [analyzingId, setAnalyzingId] = useState<string | null>(null);

const [analysisResult, setAnalysisResult] = useState<{id: string, text: string} | null>(null);

const [existingCustomerNames, setExistingCustomerNames] = useState<Set<string>>(new Set());

useEffect(() => {

// Load existing customers to check for duplicates

const customers = getCustomers();

const names = new Set(customers.map(c => c.companyName.toLowerCase().trim()));

setExistingCustomerNames(names);

}, [results]); // Re-check when results change or component mounts

const handleSearch = async (e: React.FormEvent) => {

e.preventDefault();

if (!product || !region) return;

setLoading(true);

setResults([]);

try {

const leads = await searchNewLeads(product, region);

setResults(leads);

} catch (err) {

alert("Failed to fetch leads. Check API Key or Network.");

} finally {

setLoading(false);

}

};

const handleSave = (lead: Partial<Lead>) => {

const today = new Date().toISOString().split('T')[0];

const newCustomer: Customer = {

...lead as Lead,

source: 'Google',

status: CustomerStatus.NEW,

priority: Priority.MEDIUM,

lastContactDate: '',

firstContactDate: today,

nextFollowUpDate: today,

history: [],

country: lead.country || region,

level: '2', // Default level

followUpCycle: 7 // Default cycle

};

saveCustomer(newCustomer);

// Update local duplicate check set

const newSet = new Set(existingCustomerNames);

newSet.add(lead.companyName!.toLowerCase().trim());

setExistingCustomerNames(newSet);

alert(`Saved ${lead.companyName} to CRM!`);

};

const handleAnalyze = async (lead: Partial<Lead>) => {

if(!lead.id) return;

setAnalyzingId(lead.id);

try {

const strategy = await analyzeLeadAndStrategize(lead as Lead);

setAnalysisResult({ id: lead.id, text: strategy });

} catch (error) {

alert("Analysis failed.");

} finally {

setAnalyzingId(null);

}

};

return (

<div className="space-y-6">

<div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">

<h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">

<Search className="text-primary" />

New Customer Discovery

</h2>

<div className="bg-blue-50 text-blue-800 p-3 rounded-lg mb-4 text-xs flex gap-2">

<Info size={16} className="shrink-0 mt-0.5"/>

<div>

<strong>How it works:</strong> This tool uses Google's AI model to browse live search results. It simulates a human researcher looking for "distributors" or "buyers" in your specified region, extracts contact info from websites, and presents structured data. It now attempts to find up to <strong>20 qualified leads</strong> per search.

</div>

</div>

<form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-3 gap-4">

<input

type="text"

placeholder="Product (e.g., Sodium Benzoate)"

className="p-3 border rounded-lg focus:ring-2 focus:ring-primary outline-none"

value={product}

onChange={e => setProduct(e.target.value)}

/>

<input

type="text"

placeholder="Region (e.g., Germany, Brazil)"

className="p-3 border rounded-lg focus:ring-2 focus:ring-primary outline-none"

value={region}

onChange={e => setRegion(e.target.value)}

/>

<button

disabled={loading}

type="submit"

className="bg-primary text-white p-3 rounded-lg hover:bg-sky-600 transition-colors flex items-center justify-center gap-2 font-medium"

>

{loading ? <Loader2 className="animate-spin" /> : <Search size={20} />}

Find Potential Buyers

</button>

</form>

</div>

<div className="grid grid-cols-1 md:grid-cols-2 gap-4">

{results.map((lead) => {

const isExisting = existingCustomerNames.has(lead.companyName?.toLowerCase().trim() || '');

return (

<div key={lead.id} className={`bg-white p-5 rounded-xl border transition-shadow hover:shadow-md ${isExisting ? 'border-gray-200 bg-gray-50 opacity-80' : 'border-gray-200'}`}>

<div className="flex justify-between items-start">

<div>

<h3 className="font-bold text-lg text-gray-800 flex items-center gap-2">

{lead.companyName}

{isExisting && <span className="text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full">Existing</span>}

</h3>

<div className="flex items-center gap-2 text-sm text-gray-500 mt-1">

<Briefcase size={14} /> {lead.industry} | {lead.country || region}

</div>

<div className="flex flex-wrap gap-3 mt-2">

{lead.website && (

<a href={ensureHttp(lead.website)} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-blue-600 hover:underline">

<Globe size={12} /> Website

</a>

)}

{lead.email && (

<span className="flex items-center gap-1 text-xs text-gray-600 select-all" title={lead.email}>

<Mail size={12} /> {lead.email}

</span>

)}

{lead.phone && (

<span className="flex items-center gap-1 text-xs text-gray-600 select-all">

<Phone size={12} /> {lead.phone}

</span>

)}

{lead.linkedIn && (

<a href={ensureHttp(lead.linkedIn)} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-blue-700 hover:underline">

<Linkedin size={12} /> LinkedIn

</a>

)}

</div>

</div>

<button

onClick={() => handleSave(lead)}

disabled={isExisting}

className={`p-2 rounded-full ${isExisting ? 'text-gray-400 cursor-not-allowed' : 'text-green-600 hover:bg-green-50'}`}

title={isExisting ? "Already in CRM" : "Add to CRM"}

>

{isExisting ? <CheckCircle size={24} /> : <PlusCircle size={24} />}

</button>

</div>

<p className="text-gray-600 mt-3 text-sm line-clamp-3">{lead.description}</p>

<div className="mt-4 pt-4 border-t flex gap-2">

<button

onClick={() => handleAnalyze(lead)}

className="flex-1 text-xs bg-indigo-50 text-indigo-700 py-2 px-3 rounded font-medium hover:bg-indigo-100 flex items-center justify-center gap-2"

>

{analyzingId === lead.id ? <Loader2 size={12} className="animate-spin"/> : "AI Strategy Analysis"}

</button>

</div>

{analysisResult?.id === lead.id && (

<div className="mt-3 p-3 bg-indigo-50 text-xs text-indigo-900 rounded whitespace-pre-wrap">

{analysisResult.text}

</div>

)}

</div>

);

})}

</div>

</div>

);

};

```

### 12. `components/CRM.tsx`

```typescript

import React, { useState, useEffect } from 'react';

import { Customer, CustomerStatus, Priority, Interaction } from '../types';

import { getCustomers, saveCustomer, deleteCustomer } from '../services/storageService';

import { generateEmail } from '../services/geminiService';

import { STATUS_COLORS, PRIORITY_COLORS } from '../constants';

import { Mail, Phone, Calendar, Trash2, Edit, Send, Plus, X, Globe, Linkedin, Save, Clock, Loader2, Search, Filter, AlertTriangle, ArrowRight, ArrowLeft, Ban } from 'lucide-react';

// Helper to ensure URLs have protocol

const ensureHttp = (url: string) => {

if (!url) return '';

let clean = url.trim();

if (!/^https?:\/\//i.test(clean)) {

return `https://${clean}`;

}

return clean;

};

export const CRM: React.FC = () => {

const [customers, setCustomers] = useState<Customer[]>([]);

const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>([]);

const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

// Filters

const [searchText, setSearchText] = useState('');

const [filterStatus, setFilterStatus] = useState<string>('All');

const [filterOverdue, setFilterOverdue] = useState(false);

// Modals

const [emailModal, setEmailModal] = useState<{isOpen: boolean, data: any, loading: boolean}>({ isOpen: false, data: null, loading: false });

const [isEditModalOpen, setIsEditModalOpen] = useState(false);

const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);

// Edit Form State

const [editForm, setEditForm] = useState<Partial<Customer>>({});

// New Interaction State

const [newInteraction, setNewInteraction] = useState({ date: new Date().toISOString().split('T')[0], type: 'Email', direction: 'outbound', summary: '' });

useEffect(() => {

refreshData();

}, []);

useEffect(() => {

let res = customers;

// Search Text

if (searchText) {

const lower = searchText.toLowerCase();

res = res.filter(c =>

c.companyName.toLowerCase().includes(lower) ||

c.contactPerson?.toLowerCase().includes(lower) ||

c.email?.toLowerCase().includes(lower)

);

}

// Status Filter

if (filterStatus !== 'All') {

res = res.filter(c => c.status === filterStatus);

}

// Overdue Filter

if (filterOverdue) {

const today = new Date();

res = res.filter(c => new Date(c.nextFollowUpDate) < today && c.status !== CustomerStatus.CLOSED_LOST);

}

setFilteredCustomers(res);

}, [customers, searchText, filterStatus, filterOverdue]);

const refreshData = () => {

setCustomers(getCustomers());

};

const handleDelete = (id: string) => {

if (confirm('Delete this customer permanently?')) {

deleteCustomer(id);

refreshData();

setSelectedCustomer(null);

}

};

const handleStopFollowUp = () => {

if (!selectedCustomer) return;

if (confirm("Stop following up? This will move customer to 'Closed Lost' and stop overdue alerts.")) {

const updated = { ...selectedCustomer, status: CustomerStatus.CLOSED_LOST };

saveCustomer(updated);

refreshData();

setSelectedCustomer(updated);

}

};

const handleGenerateEmail = async (type: 'cold' | 'follow-up') => {

if (!selectedCustomer) return;

setEmailModal({ isOpen: true, data: null, loading: true });

try {

const result = await generateEmail(selectedCustomer, type);

setEmailModal({ isOpen: true, data: result, loading: false });

} catch (e) {

alert("Failed to generate email");

setEmailModal({ isOpen: false, data: null, loading: false });

}

};

const openEditModal = (customer?: Customer) => {

if (customer) {

setEditForm(customer);

} else {

// New Customer Default

setEditForm({

id: crypto.randomUUID(),

companyName: '',

status: CustomerStatus.NEW,

priority: Priority.MEDIUM,

source: 'Manual',

history: [],

country: '',

level: '2',

followUpCycle: 7,

foundDate: new Date().toISOString().split('T')[0],

nextFollowUpDate: new Date().toISOString().split('T')[0]

});

}

setIsEditModalOpen(true);

};

const saveEdit = (e: React.FormEvent) => {

e.preventDefault();

if (!editForm.companyName) return;

saveCustomer(editForm as Customer);

refreshData();

setIsEditModalOpen(false);

if (selectedCustomer && selectedCustomer.id === editForm.id) {

setSelectedCustomer(editForm as Customer);

}

};

const addInteraction = (e: React.FormEvent) => {

e.preventDefault();

if (!selectedCustomer) return;

const interaction: Interaction = {

id: crypto.randomUUID(),

date: newInteraction.date,

type: newInteraction.type as any,

direction: newInteraction.direction as any,

summary: newInteraction.summary

};

const updatedCustomer = {

...selectedCustomer,

history: [interaction, ...selectedCustomer.history],

lastContactDate: newInteraction.date

};

saveCustomer(updatedCustomer);

refreshData();

setSelectedCustomer(updatedCustomer);

setIsHistoryModalOpen(false);

setNewInteraction({ date: new Date().toISOString().split('T')[0], type: 'Email', direction: 'outbound', summary: '' });

};

return (

<div className="flex h-[calc(100vh-8rem)] gap-6 relative">

{/* List View with Filters */}

<div className="w-1/3 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">

<div className="p-3 border-b bg-gray-50">

<div className="flex justify-between items-center mb-2">

<span className="font-bold text-gray-700">Client List ({filteredCustomers.length})</span>

<button onClick={() => openEditModal()} className="bg-primary text-white p-1.5 rounded hover:bg-sky-600" title="Add Customer">

<Plus size={16} />

</button>

</div>

{/* Search Bar */}

<div className="relative mb-2">

<Search className="absolute left-2 top-2 text-gray-400" size={14} />

<input

className="w-full pl-7 pr-2 py-1.5 text-sm border rounded"

placeholder="Search name, email..."

value={searchText}

onChange={e => setSearchText(e.target.value)}

/>

</div>

{/* Filter Bar */}

<div className="flex gap-2">

<select className="text-xs border rounded p-1 flex-1" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>

<option value="All">All Status</option>

{Object.values(CustomerStatus).map(s => <option key={s} value={s}>{s}</option>)}

</select>

<button

onClick={() => setFilterOverdue(!filterOverdue)}

className={`p-1 rounded border text-xs flex items-center gap-1 ${filterOverdue ? 'bg-red-50 border-red-200 text-red-600' : 'bg-white text-gray-500'}`}

title="Show overdue only"

>

<AlertTriangle size={12} /> Overdue

</button>

</div>

</div>

<div className="overflow-y-auto flex-1 p-2 space-y-2">

{filteredCustomers.map(c => {

const isOverdue = new Date(c.nextFollowUpDate) < new Date() && c.status !== CustomerStatus.CLOSED_LOST;

const isClosed = c.status === CustomerStatus.CLOSED_LOST;

return (

<div

key={c.id}

onClick={() => setSelectedCustomer(c)}

className={`p-4 rounded-lg cursor-pointer border transition-colors relative

${selectedCustomer?.id === c.id ? 'border-primary bg-blue-50' : 'border-transparent hover:bg-gray-50'}

${isClosed ? 'opacity-50 grayscale bg-gray-100' : ''}

`}

>

<div className="flex justify-between items-start">

<h4 className="font-bold text-gray-800 truncate pr-4">{c.companyName}</h4>

{isOverdue && (

<div title="Overdue!" className="absolute top-4 right-2">

<AlertTriangle size={14} className="text-red-500" />

</div>

)}

</div>

<div className="flex gap-2 mt-1">

<span className={`text-[10px] px-2 py-0.5 rounded-full ${STATUS_COLORS[c.status]}`}>{c.status}</span>

<span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{c.source}</span>

</div>

<div className="flex justify-between mt-2 text-xs text-gray-500">

<span>{c.country || 'No Country'}</span>

</div>

{/* Last interaction snippet */}

{c.history.length > 0 ? (

<p className="mt-2 text-xs text-gray-400 italic truncate border-t pt-1">

Last: {c.history[0].summary}

</p>

) : (

<p className="mt-2 text-xs text-gray-300 italic border-t pt-1">No history</p>

)}

</div>

)})}

</div>

</div>

{/* Detail View */}

<div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">

{selectedCustomer ? (

<>

<div className="p-6 border-b flex justify-between items-start bg-gray-50">

<div>

<h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">

{selectedCustomer.companyName}

{selectedCustomer.linkedIn && (

<a href={ensureHttp(selectedCustomer.linkedIn)} target="_blank" className="text-blue-700 hover:scale-110 transition-transform"><Linkedin size={20}/></a>

)}

</h2>

<div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-600">

{selectedCustomer.website && (

<a href={ensureHttp(selectedCustomer.website)} target="_blank" className="flex items-center gap-1 text-blue-600 hover:underline">

<Globe size={14}/> Website

</a>

)}

{selectedCustomer.email && (

<a href={`mailto:${selectedCustomer.email}`} className="flex items-center gap-1 text-blue-600 hover:underline">

<Mail size={14}/> {selectedCustomer.email}

</a>

)}

{selectedCustomer.phone && <span className="flex items-center gap-1 select-all"><Phone size={14}/> {selectedCustomer.phone}</span>}

</div>

</div>

<div className="flex gap-2">

<button onClick={() => openEditModal(selectedCustomer)} className="p-2 text-gray-500 hover:text-primary bg-white border rounded shadow-sm" title="Edit"><Edit size={18}/></button>

<button onClick={handleStopFollowUp} className="p-2 text-gray-500 hover:text-red-500 bg-white border rounded shadow-sm" title="Stop Follow-up (Close Lost)"><Ban size={18}/></button>

<button onClick={() => handleDelete(selectedCustomer.id)} className="p-2 text-gray-400 hover:text-red-700 bg-white border rounded shadow-sm" title="Delete"><Trash2 size={18}/></button>

</div>

</div>

<div className="p-6 overflow-y-auto flex-1 space-y-6">

{/* Actions */}

<div className="flex gap-3">

<button

onClick={() => handleGenerateEmail('follow-up')}

className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg hover:bg-sky-600 shadow-sm"

>

<Send size={16} /> AI Email Draft

</button>

<button

onClick={() => setIsHistoryModalOpen(true)}

className="flex items-center gap-2 bg-secondary text-white px-4 py-2 rounded-lg hover:bg-emerald-600 shadow-sm"

>

<Clock size={16} /> Log Interaction

</button>

</div>

{/* Detailed Grid */}

<div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-lg border border-slate-200 text-sm">

<div><span className="label">Country</span><p className="val">{selectedCustomer.country || '-'}</p></div>

<div><span className="label">Level</span><p className="val">{selectedCustomer.level || '-'}</p></div>

<div><span className="label">Products</span><p className="val">{selectedCustomer.products || '-'}</p></div>

<div><span className="label">Application</span><p className="val">{selectedCustomer.application || '-'}</p></div>

<div><span className="label">First Contact</span><p className="val">{selectedCustomer.firstContactDate || '-'}</p></div>

<div><span className="label">Last Contact</span><p className="val">{selectedCustomer.lastContactDate || '-'}</p></div>

<div><span className="label">Next Follow-up</span><p className={`val font-bold ${new Date(selectedCustomer.nextFollowUpDate) < new Date() && selectedCustomer.status !== CustomerStatus.CLOSED_LOST ? 'text-red-600' : 'text-gray-800'}`}>{selectedCustomer.nextFollowUpDate}</p></div>

<div><span className="label">Source</span><p className="val">{selectedCustomer.source}</p></div>

</div>

<div className="grid grid-cols-1 gap-4">

<div>

<span className="label block mb-1">Description</span>

<div className="p-3 bg-gray-50 rounded border text-sm">{selectedCustomer.description || 'No description'}</div>

</div>

</div>

{/* Chat Style History */}

<div>

<h3 className="font-bold text-gray-800 mb-4 border-b pb-2">Interaction History</h3>

<div className="space-y-4">

{selectedCustomer.history.length === 0 && <p className="text-gray-400 text-sm text-center py-4">No history recorded yet.</p>}

{[...selectedCustomer.history].reverse().map(h => {

// Backward compatibility: if no direction, assume Outbound (legacy data)

const isOutbound = h.direction === 'outbound' || !h.direction;

return (

<div key={h.id} className={`flex ${isOutbound ? 'justify-end' : 'justify-start'}`}>

<div className={`max-w-[80%] rounded-xl p-3 shadow-sm ${isOutbound ? 'bg-blue-100 rounded-tr-none' : 'bg-white border rounded-tl-none'}`}>

<div className="flex items-center gap-2 mb-1 opacity-70 text-xs">

{isOutbound ? <ArrowRight size={12}/> : <ArrowLeft size={12}/>}

<span className="font-bold uppercase">{h.type}</span>

<span>•</span>

<span>{h.date}</span>

</div>

<p className="text-gray-800 text-sm whitespace-pre-wrap">{h.summary}</p>

</div>

</div>

)})}

</div>

</div>

</div>

</>

) : (

<div className="flex-1 flex flex-col items-center justify-center text-gray-400">

<p>Select a customer to view details</p>

</div>

)}

</div>

{/* Edit Modal (Add/Edit) */}

{isEditModalOpen && (

<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">

<div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">

<div className="flex justify-between mb-4">

<h3 className="text-xl font-bold">{editForm.id ? 'Edit Customer' : 'Add Customer'}</h3>

<button onClick={() => setIsEditModalOpen(false)}><X size={20}/></button>

</div>

<form onSubmit={saveEdit} className="grid grid-cols-2 gap-4">

<div className="col-span-2 md:col-span-1">

<label className="block text-xs font-bold text-gray-500">Company Name *</label>

<input required value={editForm.companyName} onChange={e => setEditForm({...editForm, companyName: e.target.value})} className="input-field" />

</div>

<div>

<label className="block text-xs font-bold text-gray-500">Country</label>

<input value={editForm.country} onChange={e => setEditForm({...editForm, country: e.target.value})} className="input-field" />

</div>

<div>

<label className="block text-xs font-bold text-gray-500">Website</label>

<input value={editForm.website} onChange={e => setEditForm({...editForm, website: e.target.value})} className="input-field" />

</div>

<div>

<label className="block text-xs font-bold text-gray-500">LinkedIn</label>

<input value={editForm.linkedIn} onChange={e => setEditForm({...editForm, linkedIn: e.target.value})} className="input-field" />

</div>

<div>

<label className="block text-xs font-bold text-gray-500">Contact Person</label>

<input value={editForm.contactPerson} onChange={e => setEditForm({...editForm, contactPerson: e.target.value})} className="input-field" />

</div>

<div>

<label className="block text-xs font-bold text-gray-500">Email</label>

<input value={editForm.email} onChange={e => setEditForm({...editForm, email: e.target.value})} className="input-field" />

</div>

<div>

<label className="block text-xs font-bold text-gray-500">Phone</label>

<input value={editForm.phone} onChange={e => setEditForm({...editForm, phone: e.target.value})} className="input-field" />

</div>

{/* Excel Specifics */}

<div>

<label className="block text-xs font-bold text-gray-500">Level (1-5/VIP)</label>

<input value={editForm.level} onChange={e => setEditForm({...editForm, level: e.target.value})} className="input-field" />

</div>

<div>

<label className="block text-xs font-bold text-gray-500">Products</label>

<input value={editForm.products} onChange={e => setEditForm({...editForm, products: e.target.value})} className="input-field" placeholder="e.g. Sweeteners" />

</div>

<div>

<label className="block text-xs font-bold text-gray-500">Application</label>

<input value={editForm.application} onChange={e => setEditForm({...editForm, application: e.target.value})} className="input-field" placeholder="e.g. Dairy" />

</div>

<div>

<label className="block text-xs font-bold text-gray-500">Follow-up Cycle (Days)</label>

<input type="number" value={editForm.followUpCycle} onChange={e => setEditForm({...editForm, followUpCycle: parseInt(e.target.value)})} className="input-field" />

</div>

<div>

<label className="block text-xs font-bold text-gray-500">Status</label>

<select value={editForm.status} onChange={e => setEditForm({...editForm, status: e.target.value as any})} className="input-field">

{Object.values(CustomerStatus).map(s => <option key={s} value={s}>{s}</option>)}

</select>

</div>

<div>

<label className="block text-xs font-bold text-gray-500">Next Follow-up</label>

<input type="date" value={editForm.nextFollowUpDate} onChange={e => setEditForm({...editForm, nextFollowUpDate: e.target.value})} className="input-field" />

</div>

<div className="col-span-2">

<label className="block text-xs font-bold text-gray-500">Notes / Description</label>

<textarea rows={3} value={editForm.description} onChange={e => setEditForm({...editForm, description: e.target.value})} className="input-field" />

</div>

<button type="submit" className="col-span-2 bg-primary text-white py-3 rounded hover:bg-sky-600 font-bold flex justify-center gap-2">

<Save size={18} /> Save Customer

</button>

</form>

</div>

</div>

)}

{/* History Modal */}

{isHistoryModalOpen && (

<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">

<div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">

<h3 className="text-xl font-bold mb-4">Log Interaction</h3>

<form onSubmit={addInteraction} className="space-y-4">

<div className="grid grid-cols-2 gap-2">

<input type="date" value={newInteraction.date} onChange={e => setNewInteraction({...newInteraction, date: e.target.value})} className="input-field" />

<select value={newInteraction.direction} onChange={e => setNewInteraction({...newInteraction, direction: e.target.value})} className="input-field bg-blue-50 border-blue-200">

<option value="outbound">Outbound (Me)</option>

<option value="inbound">Inbound (Client)</option>

</select>

</div>

<select value={newInteraction.type} onChange={e => setNewInteraction({...newInteraction, type: e.target.value})} className="input-field">

<option>Email</option>

<option>Call</option>

<option>Meeting</option>

<option>LinkedIn</option>

<option>Other</option>

</select>

<textarea rows={4} placeholder="Summary of conversation..." value={newInteraction.summary} onChange={e => setNewInteraction({...newInteraction, summary: e.target.value})} className="input-field" />

<div className="flex gap-2 justify-end">

<button type="button" onClick={() => setIsHistoryModalOpen(false)} className="px-4 py-2 text-gray-500">Cancel</button>

<button type="submit" className="bg-secondary text-white px-4 py-2 rounded">Add Log</button>

</div>

</form>

</div>

</div>

)}

{/* Email Modal */}

{emailModal.isOpen && (

<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">

<div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl p-6">

<div className="flex justify-between mb-4">

<h3 className="text-xl font-bold">AI Drafted Email</h3>

<button onClick={() => setEmailModal({ ...emailModal, isOpen: false })} className="text-gray-400 hover:text-gray-600">Close</button>

</div>

{emailModal.loading ? <div className="h-48 flex items-center justify-center"><Loader2 className="animate-spin text-primary" size={32}/></div> : (

<div className="space-y-4">

<input readOnly value={emailModal.data?.subject} className="w-full bg-gray-50 border p-2 rounded" />

<textarea readOnly rows={10} value={emailModal.data?.body} className="w-full bg-gray-50 border p-2 rounded" />

<div className="flex justify-end gap-2">

<button onClick={() => navigator.clipboard.writeText(`${emailModal.data.subject}\n\n${emailModal.data.body}`)} className="bg-secondary text-white px-4 py-2 rounded">Copy</button>

</div>

</div>

)}

</div>

</div>

)}

<style>{`

.input-field {

width: 100%;

padding: 0.5rem;

border: 1px solid #e2e8f0;

border-radius: 0.375rem;

margin-top: 0.25rem;

}

.label {

font-size: 0.75rem;

font-weight: 700;

color: #94a3b8;

text-transform: uppercase;

}

.val {

font-size: 0.875rem;

color: #1e293b;

}

`}</style>

</div>

);

};

import React, { useState, useEffect } from 'react';

import { KnowledgeItem } from '../types';

import { getKnowledgeBase, saveKnowledgeItem, deleteKnowledgeItem } from '../services/storageService';

import { Book, Plus, Trash2, Tag, FileText } from 'lucide-react';

export const KnowledgeBase: React.FC = () => {

const [items, setItems] = useState<KnowledgeItem[]>([]);

const [isAdding, setIsAdding] = useState(false);

// Form State

const [title, setTitle] = useState('');

const [content, setContent] = useState('');

const [category, setCategory] = useState<KnowledgeItem['category']>('Product');

useEffect(() => {

setItems(getKnowledgeBase());

}, []);

const handleSubmit = (e: React.FormEvent) => {

e.preventDefault();

const newItem: KnowledgeItem = {

id: crypto.randomUUID(),

title,

content,

category,

tags: [],

createdAt: new Date().toISOString()

};

saveKnowledgeItem(newItem);

setItems(getKnowledgeBase());

setIsAdding(false);

setTitle('');

setContent('');

};

const handleDelete = (id: string) => {

if(confirm("Delete this knowledge item?")) {

deleteKnowledgeItem(id);

setItems(getKnowledgeBase());

}

};

return (

<div className="space-y-6">

<div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm border border-gray-100">

<div>

<h2 className="text-xl font-bold text-gray-800">Knowledge Base</h2>

<p className="text-sm text-gray-500">Store product details, competitor info, and templates for the AI to use.</p>

</div>

<button

onClick={() => setIsAdding(!isAdding)}

className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg hover:bg-sky-600"

>

<Plus size={20} /> Add Entry

</button>

</div>

{isAdding && (

<div className="bg-white p-6 rounded-xl shadow-lg border border-primary animate-fade-in">

<form onSubmit={handleSubmit} className="space-y-4">

<div className="grid grid-cols-2 gap-4">

<div>

<label className="block text-sm font-medium text-gray-700">Title</label>

<input required value={title} onChange={e => setTitle(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md p-2" placeholder="e.g., Sodium Alginate Tech Sheet" />

</div>

<div>

<label className="block text-sm font-medium text-gray-700">Category</label>

<select value={category} onChange={e => setCategory(e.target.value as any)} className="mt-1 block w-full border border-gray-300 rounded-md p-2">

<option value="Product">Product Info</option>

<option value="Market">Market Intel</option>

<option value="SalesWait">Sales Script</option>

<option value="Conversation">AI Chat Log</option>

</select>

</div>

</div>

<div>

<label className="block text-sm font-medium text-gray-700">Content</label>

<textarea required value={content} onChange={e => setContent(e.target.value)} rows={5} className="mt-1 block w-full border border-gray-300 rounded-md p-2" placeholder="Paste product specs, price lists, or important industry news here..." />

</div>

<div className="flex justify-end gap-2">

<button type="button" onClick={() => setIsAdding(false)} className="px-4 py-2 text-gray-500 hover:text-gray-700">Cancel</button>

<button type="submit" className="bg-primary text-white px-4 py-2 rounded hover:bg-sky-600">Save to KB</button>

</div>

</form>

</div>

)}

<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

{items.map(item => (

<div key={item.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow relative group">

<div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">

<button onClick={() => handleDelete(item.id)} className="text-gray-400 hover:text-red-500"><Trash2 size={16}/></button>

</div>

<div className="flex items-center gap-2 mb-3">

<span className={`px-2 py-1 rounded text-xs font-bold ${

item.category === 'Product' ? 'bg-blue-100 text-blue-800' :

item.category === 'Market' ? 'bg-green-100 text-green-800' :

'bg-purple-100 text-purple-800'

}`}>

{item.category}

</span>

</div>

<h3 className="font-bold text-lg text-gray-800 mb-2 flex items-center gap-2">

<FileText size={18} className="text-gray-400"/> {item.title}

</h3>

<p className="text-gray-600 text-sm line-clamp-4 whitespace-pre-line">

{item.content}

</p>

<div className="mt-4 pt-4 border-t text-xs text-gray-400 flex items-center gap-1">

<Tag size={12} /> Used by AI for email generation

</div>

</div>

))}

</div>

</div>

);

};

import React, { useRef } from 'react';

import { Download, Upload, RefreshCw, AlertTriangle, FileSpreadsheet } from 'lucide-react';

import { exportData, importData, exportCustomersToCSV } from '../services/storageService';

export const Settings: React.FC = () => {

const fileInputRef = useRef<HTMLInputElement>(null);

const handleExportJSON = () => {

const jsonString = exportData();

const blob = new Blob([jsonString], { type: 'application/json' });

const url = URL.createObjectURL(blob);

const a = document.createElement('a');

a.href = url;

a.download = `nutrisales_backup_${new Date().toISOString().split('T')[0]}.json`;

document.body.appendChild(a);

a.click();

document.body.removeChild(a);

};

const handleExportCSV = () => {

const csvString = exportCustomersToCSV();

const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });

const url = URL.createObjectURL(blob);

const a = document.createElement('a');

a.href = url;

a.download = `customer_list_${new Date().toISOString().split('T')[0]}.csv`;

document.body.appendChild(a);

a.click();

document.body.removeChild(a);

};

const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {

const file = e.target.files?.[0];

if (!file) return;

const reader = new FileReader();

reader.onload = (event) => {

const content = event.target?.result as string;

if (content) {

if (confirm("Warning: Importing will OVERWRITE current data. Continue?")) {

const success = importData(content);

if (success) {

alert("Data imported successfully! Reloading...");

window.location.reload();

} else {

alert("Failed to import. Invalid JSON file.");

}

}

}

};

reader.readAsText(file);

if (fileInputRef.current) fileInputRef.current.value = '';

};

const handleResetKey = () => {

if(confirm("Reset API Key? You will need to enter it again.")) {

localStorage.removeItem('ns_api_key');

window.location.reload();

}

};

return (

<div className="space-y-6 max-w-4xl animate-fade-in">

<div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">

<h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">

<RefreshCw className="text-primary" />

Data Management

</h2>

<p className="text-gray-600 mb-6">

Manage your local data. Use CSV for viewing in Excel, and JSON for full system backups.

</p>

<div className="grid grid-cols-1 md:grid-cols-3 gap-6">

<div className="border border-gray-200 rounded-lg p-6 bg-gray-50 hover:bg-white transition-colors">

<h3 className="font-bold text-gray-800 mb-2 flex items-center gap-2">

<FileSpreadsheet size={20} className="text-green-600"/> Export to Excel

</h3>

<p className="text-sm text-gray-500 mb-4">Download customer list as a CSV file to view in Excel or Sheets.</p>

<button onClick={handleExportCSV} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 w-full text-sm">

Download CSV

</button>

</div>

<div className="border border-gray-200 rounded-lg p-6 bg-gray-50 hover:bg-white transition-colors">

<h3 className="font-bold text-gray-800 mb-2 flex items-center gap-2">

<Download size={20} className="text-blue-600"/> System Backup

</h3>

<p className="text-sm text-gray-500 mb-4">Download a full .json backup including leads, customers, and history.</p>

<button onClick={handleExportJSON} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 w-full text-sm">

Download JSON

</button>

</div>

<div className="border border-gray-200 rounded-lg p-6 bg-gray-50 hover:bg-white transition-colors">

<h3 className="font-bold text-gray-800 mb-2 flex items-center gap-2">

<Upload size={20} className="text-purple-600"/> Restore Backup

</h3>

<p className="text-sm text-gray-500 mb-4">Restore data from a previously saved .json backup file.</p>

<input

type="file"

accept=".json"

ref={fileInputRef}

onChange={handleImport}

className="hidden"

/>

<button onClick={() => fileInputRef.current?.click()} className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 w-full text-sm">

Select JSON File

</button>

</div>

</div>

</div>

<div className="bg-white p-6 rounded-xl shadow-sm border border-red-100">

<h2 className="text-xl font-bold text-red-600 mb-4 flex items-center gap-2">

<AlertTriangle />

Danger Zone

</h2>

<div className="flex items-center justify-between">

<div>

<h3 className="font-bold text-gray-800">Reset API Key</h3>

<p className="text-sm text-gray-500">Remove the stored Google Gemini API Key. Use this if you need to switch accounts.</p>

</div>

<button onClick={handleResetKey} className="border border-red-300 text-red-600 px-4 py-2 rounded hover:bg-red-50">

Reset Key

</button>

</div>

</div>

</div>

);

};

import React, { useState, useEffect, useRef } from 'react';

import { Send, Bot, User, Trash2, Loader2 } from 'lucide-react';

import { ChatMessage } from '../types';

import { getChatHistory, saveChatHistory, clearChatHistory } from '../services/storageService';

import { sendMessageToConsultant } from '../services/geminiService';

export const AIConsultant: React.FC = () => {

const [messages, setMessages] = useState<ChatMessage[]>([]);

const [input, setInput] = useState('');

const [loading, setLoading] = useState(false);

const scrollRef = useRef<HTMLDivElement>(null);

useEffect(() => {

setMessages(getChatHistory());

}, []);

useEffect(() => {

if (scrollRef.current) {

scrollRef.current.scrollTop = scrollRef.current.scrollHeight;

}

}, [messages]);

const handleSend = async (e: React.FormEvent) => {

e.preventDefault();

if (!input.trim() || loading) return;

const userMsg: ChatMessage = {

role: 'user',

text: input,

timestamp: Date.now()

};

const newHistory = [...messages, userMsg];

setMessages(newHistory);

saveChatHistory(newHistory);

setInput('');

setLoading(true);

try {

const responseText = await sendMessageToConsultant(userMsg.text, newHistory);

const aiMsg: ChatMessage = {

role: 'model',

text: responseText,

timestamp: Date.now()

};

const updatedHistory = [...newHistory, aiMsg];

setMessages(updatedHistory);

saveChatHistory(updatedHistory);

} catch (error) {

console.error(error);

} finally {

setLoading(false);

}

};

const handleClear = () => {

if (confirm("Clear conversation history with James Wang?")) {

clearChatHistory();

setMessages([]);

}

};

return (

<div className="flex flex-col h-[calc(100vh-8rem)] bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">

{/* Header */}

<div className="p-4 border-b bg-slate-50 flex justify-between items-center">

<div className="flex items-center gap-3">

<div className="bg-primary/10 p-2 rounded-full text-primary">

<Bot size={24} />

</div>

<div>

<h2 className="font-bold text-gray-800">James Wang (王晓龙)</h2>

<p className="text-xs text-gray-500">Industry Solution Expert | The Novochem Group</p>

</div>

</div>

<button onClick={handleClear} className="text-gray-400 hover:text-red-500 p-2 rounded-full hover:bg-gray-100" title="Clear History">

<Trash2 size={18} />

</button>

</div>

{/* Chat Area */}

<div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50">

{messages.length === 0 && (

<div className="text-center text-gray-400 mt-20">

<Bot size={48} className="mx-auto mb-4 opacity-20" />

<p>Hello! I am James, your Food Additive Consultant.</p>

<p className="text-sm mt-2">Ask me about market trends, tech solutions, or help drafting an email.</p>

</div>

)}

{messages.map((msg, idx) => (

<div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>

<div className={`flex gap-3 max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>

<div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-indigo-500 text-white' : 'bg-primary text-white'}`}>

{msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}

</div>

<div className={`p-4 rounded-xl shadow-sm whitespace-pre-wrap leading-relaxed ${

msg.role === 'user'

? 'bg-indigo-500 text-white rounded-tr-none'

: 'bg-white text-gray-800 border border-gray-200 rounded-tl-none'

}`}>

{msg.text}

</div>

</div>

</div>

))}

{loading && (

<div className="flex justify-start">

<div className="flex gap-3 max-w-[80%]">

<div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center shrink-0">

<Bot size={16} />

</div>

<div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 rounded-tl-none flex items-center gap-2 text-gray-500">

<Loader2 size={16} className="animate-spin" /> James is thinking...

</div>

</div>

</div>

)}

</div>

{/* Input Area */}

<div className="p-4 bg-white border-t">

<form onSubmit={handleSend} className="flex gap-4">

<input

value={input}

onChange={(e) => setInput(e.target.value)}

placeholder="Ask James about technical solutions, competitor analysis, or email drafts..."

className="flex-1 p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary outline-none"

disabled={loading}

/>

<button

type="submit"

disabled={!input.trim() || loading}

className="bg-primary text-white px-6 py-3 rounded-xl hover:bg-sky-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium flex items-center gap-2"

>

<Send size={18} /> Send

</button>

</form>

</div>

</div>

);

};