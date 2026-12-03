import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {getAuth,signInAnonymously} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {getDatabase,ref,set,get,onValue,remove,push,update} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js';
const app=initializeApp({apiKey:'AIzaSyAM2R2X1OFVbaygXT4cNPEHUZAjmqNnV9Y',authDomain:'famliybite-71e32.firebaseapp.com',projectId:'famliybite-71e32',storageBucket:'famliybite-71e32.firebasestorage.app',messagingSenderId:'301384828334',appId:'1:301384828334:web:78d629cfd0f5760e22f43f',databaseURL:'https://famliybite-71e32-default-rtdb.firebaseio.com'});
export const db=getDatabase(app),auth=getAuth(app);export const login=()=>signInAnonymously(auth);export {ref,set,get,onValue,remove,push,update};
