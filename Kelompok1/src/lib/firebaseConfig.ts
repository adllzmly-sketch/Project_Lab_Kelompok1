import { initializeApp, getApp, getApps } from 'firebase/app';

const firebaseConfig = {
  apiKey: 'AIzaSyBdtdCFLndZQzhIOq_F6Mw7GApcLAJIMCA',
  authDomain: 'kasormawa.firebaseapp.com',
  projectId: 'kasormawa',
  storageBucket: 'kasormawa.firebasestorage.app',
  messagingSenderId: '1080285885166',
  appId: '1:1080285885166:web:66442d3d0e87f286aab9ff',
};

export const firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
